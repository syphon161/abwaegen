/**
 * Cloudflare Worker (static assets + scheduled cron trigger)
 *
 * - Serves static assets (Astro dist) via env.ASSETS
 * - Applies cache policy: HTML short, hashed/static assets long, with ETag
 * - Daily cron trigger calls GitHub Actions workflow_dispatch to refresh data
 *
 * Required secrets/vars (configure in Cloudflare dashboard / wrangler secret, NOT in repo):
 * - GITHUB_TOKEN: fine-grained PAT with Actions: Read and write (or repo workflow) for this repo
 * - GITHUB_REPO: "owner/repo" (optional, defaults to "syphon161/abwaegen")
 * - GITHUB_WORKFLOW: workflow file name (optional, defaults to "update-brief.yml")
 * - ARGUMENT_CHECK_ENABLED: "1" to enable /api/argument-check (default: off)
 */

import { FEEDS, fetchFeed, summarizeItem, dedupeFeedItems, rankEntries, isSelectableEntry, limitEntriesPerDay, parseBoundedInt, AI_MODEL, AI_REQUEST_OPTIONS, extractAiText } from './lib/brief-core.mjs';
import { isBriefUpdateSlot, berlinClock } from './lib/brief-schedule.mjs';
import { sanitizeInput, detectAbuse, findRelevantSources, buildPrompt, postValidateAnswer, refusalForAbuse, MAX_INPUT } from './lib/argument-check.mjs';
import argumentTopicsData from './data/argument-themen.json';
import sourcesData from './data/sources.json';

const DEFAULT_REPO = "syphon161/abwaegen";
const DEFAULT_WORKFLOW = "update-brief.yml";
// Muss mit wrangler.toml [triggers] crons übereinstimmen (siehe scripts/check-worker-cron.mjs).
const EXPECTED_CRONS = ["0 6-23 * * *"];

const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

function hasFileExtension(pathname) {
  return /\.[a-z0-9]+$/i.test(pathname);
}

function isHtmlResponse(pathname) {
  if (pathname === "/" || pathname.endsWith("/") || pathname.endsWith(".html")) return true;
  // Clean URLs (no extension) are HTML routes in this static site.
  return !hasFileExtension(pathname);
}

function isImmutableAsset(pathname) {
  return pathname.startsWith("/_astro/") ||
    pathname.startsWith("/fonts/") ||
    /\.(?:woff2|woff|ttf|otf|png|jpg|jpeg|webp|avif|gif|svg|ico|css|js|mjs|map)$/.test(pathname);
}

function contentTypeFor(pathname) {
  if (pathname.endsWith(".css")) return "text/css; charset=utf-8";
  if (pathname.endsWith(".js") || pathname.endsWith(".mjs")) return "text/javascript; charset=utf-8";
  if (pathname.endsWith(".svg")) return "image/svg+xml";
  if (pathname.endsWith(".png")) return "image/png";
  if (pathname.endsWith(".jpg") || pathname.endsWith(".jpeg")) return "image/jpeg";
  if (pathname.endsWith(".webp")) return "image/webp";
  if (pathname.endsWith(".avif")) return "image/avif";
  if (pathname.endsWith(".gif")) return "image/gif";
  if (pathname.endsWith(".ico")) return "image/x-icon";
  if (pathname.endsWith(".woff2")) return "font/woff2";
  if (pathname.endsWith(".woff")) return "font/woff";
  if (pathname.endsWith(".webmanifest")) return "application/manifest+json; charset=utf-8";
  if (pathname.endsWith(".xml")) return "application/xml; charset=utf-8";
  if (pathname.endsWith(".json")) return "application/json; charset=utf-8";
  if (pathname.endsWith(".txt")) return "text/plain; charset=utf-8";
  if (pathname.endsWith(".html") || pathname === "/" || pathname.endsWith("/")) return "text/html; charset=utf-8";
  return null;
}

async function withCacheAndSecurity(request, env) {
  const url = new URL(request.url);
  const assetResponse = env.ASSETS && typeof env.ASSETS.fetch === "function"
    ? await env.ASSETS.fetch(request)
    : new Response("Not found", { status: 404 });

  const headers = new Headers(assetResponse.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);

  const pathname = url.pathname;
  const contentType = headers.get("content-type") || "";
  const explicitType = contentTypeFor(pathname);
  if (explicitType) headers.set("Content-Type", explicitType);

  if (pathname === "/sw.js") {
    headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
  } else if (pathname === "/manifest.webmanifest" || pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    headers.set("Cache-Control", "public, max-age=0, s-maxage=3600, must-revalidate");
  } else if (isHtmlResponse(pathname)) {
    headers.set("Cache-Control", "public, max-age=0, s-maxage=300, must-revalidate");
  } else if (isImmutableAsset(pathname)) {
    const cacheControl = pathname.startsWith("/_astro/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=604800, stale-while-revalidate=86400";
    headers.set("Cache-Control", cacheControl);
  } else {
    headers.set("Cache-Control", "public, max-age=300");
  }

  // Noindex for error/utility pages.
  if (assetResponse.status === 404 || pathname === "/404" || pathname === "/404.html" || pathname === "/offline.html" || pathname === "/placeholder.html") {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  // Ensure ETag exists.
  let etag = headers.get("etag");
  if (!etag) {
    const body = await assetResponse.arrayBuffer();
    const hash = await crypto.subtle.digest("SHA-1", body);
    const hex = Array.from(new Uint8Array(hash)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
    etag = `W/"${hex}"`;
    headers.set("ETag", etag);

    const ifNoneMatch = request.headers.get("if-none-match");
    if (ifNoneMatch) {
      const candidates = ifNoneMatch.split(",").map((v) => v.trim());
      if (candidates.includes(etag) || candidates.includes("*")) {
        return new Response(null, { status: 304, headers });
      }
    }
    return new Response(body, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
  }

  const ifNoneMatch = request.headers.get("if-none-match");
  if (ifNoneMatch && etag && (request.method === "GET" || request.method === "HEAD")) {
    const candidates = ifNoneMatch.split(",").map((v) => v.trim());
    if (candidates.includes(etag) || candidates.includes("*")) {
      return new Response(null, { status: 304, headers });
    }
  }

  return new Response(assetResponse.body, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
}

async function githubGetFile(env, repo, filePath) {
  const token = env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${filePath}`, {
    headers: { 'Accept': 'application/vnd.github+json', 'Authorization': `Bearer ${token}`, 'User-Agent': 'abwaegen-worker-cron' }
  });
  if (res.status === 404) return { ok: true, missing: true, sha: null, content: null, status: res.status };
  if (!res.ok) return { ok: false, sha: null, content: null, status: res.status };
  const json = await res.json();
  const text = json.content ? decodeURIComponent(escape(atob(String(json.content).replace(/\n/g, '')))) : null;
  let content = null;
  if (text) {
    try { content = JSON.parse(text); }
    catch { return { ok: false, sha: json.sha || null, content: null, status: res.status, parseError: true }; }
  }
  return { ok: true, missing: false, sha: json.sha || null, content, status: res.status };
}

async function githubPutFile(env, repo, filePath, content, message, sha) {
  const token = env.GITHUB_TOKEN;
  const body = {
    message,
    content: btoa(unescape(encodeURIComponent(content))),
    branch: 'main',
  };
  if (sha) body.sha = sha;
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${filePath}`, {
    method: 'PUT',
    headers: { 'Accept': 'application/vnd.github+json', 'Authorization': `Bearer ${token}`, 'User-Agent': 'abwaegen-worker-cron', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, text: text.slice(0, 300) };
}

async function runBriefPipelineWithAI(env) {
  if (!env?.AI || typeof env.AI.run !== 'function') {
    return { ok: false, skipped: true, reason: 'AI binding not configured' };
  }
  const repo = env.GITHUB_REPO || DEFAULT_REPO;
  if (!env.GITHUB_TOKEN) {
    return { ok: false, skipped: true, reason: 'GITHUB_TOKEN not configured' };
  }

  const existingSrc = await githubGetFile(env, repo, 'src/data/brief.json');
  if (!existingSrc.ok) {
    return { ok: false, stage: 'read:src/data/brief.json', status: existingSrc.status, parseError: !!existingSrc.parseError };
  }
  const previous = Array.isArray(existingSrc.content) ? existingSrc.content : [];
  const manual = previous.filter((e) => !e.auto);

  let auto = [];
  let rejected = 0;

  // Zentrale Auswahl: alle Feeds zusammenführen, Duplikate entfernen,
  // Routine-/Nicht-politische Einträge herausfiltern, nach Relevanz sortieren
  // und pro Tag begrenzen. Danach folgen KI-Aufrufe nur für die gewählten Einträge.
  const rawItems = [];
  for (const feed of FEEDS) {
    try {
      const { items } = await fetchFeed(feed);
      for (const item of items) {
        if (!item.link || !item.title) continue;
        rawItems.push({ ...item, feed });
      }
    } catch (e) {
      console.warn('[brief-ai] feed failed', feed.url, e?.message || e);
    }
  }

  const unique = dedupeFeedItems(rawItems).filter((it) => isSelectableEntry(it));
  const ranked = rankEntries(unique);
  // Fehlkonfigurierte Grenzen (z. B. nicht numerische Umgebungsvariablen)
  // dürfen nicht zu einer leeren Auswahl oder unbegrenzten Mengen führen.
  const maxItems = parseBoundedInt(env.BRIEF_MAX_ITEMS, 64, { min: 1, max: 200 });
  const maxPerDay = parseBoundedInt(env.BRIEF_MAX_PER_DAY, 8, { min: 1, max: 50 });
  const selected = limitEntriesPerDay(ranked, maxPerDay).slice(0, maxItems);

  for (const item of selected) {
    const result = await summarizeItem(item, item.feed, env);
    if (result.ok) auto.push(result.entry);
    else rejected++;
  }

  auto.sort((a, b) => String(b.date).localeCompare(String(a.date)) || a.title.localeCompare(b.title));
  const merged = [...auto, ...manual].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const json = JSON.stringify(merged, null, 2) + '\n';

  const put1 = await githubPutFile(env, repo, 'src/data/brief.json', json, 'chore: update daily brief (AI draft)', existingSrc.sha);
  if (!put1.ok) return { ok: false, stage: 'src/data/brief.json', ...put1, auto: auto.length, rejected };
  const dataExisting = await githubGetFile(env, repo, 'data/brief.json');
  if (!dataExisting.ok) {
    return { ok: false, stage: 'read:data/brief.json', status: dataExisting.status, parseError: !!dataExisting.parseError, auto: auto.length, rejected, src: put1.status };
  }
  const put2 = await githubPutFile(env, repo, 'data/brief.json', json, 'chore: update daily brief data (AI draft)', dataExisting.sha);
  return { ok: put2.ok, auto: auto.length, rejected, src: put1.status, data: put2.status, dataError: put2.ok ? undefined : put2.text };
}

const DISPATCH_TIMEOUT_MS = 8000;
const DISPATCH_RETRIES = 2;

async function triggerGithubWorkflow(env) {
  const repo = env.GITHUB_REPO || DEFAULT_REPO;
  const workflow = env.GITHUB_WORKFLOW || DEFAULT_WORKFLOW;
  const token = env.GITHUB_TOKEN;
  if (!token) {
    return { ok: false, skipped: true, reason: "GITHUB_TOKEN not configured" };
  }

  const url = `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`;
  let last = null;
  for (let attempt = 0; attempt <= DISPATCH_RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": `Bearer ${token}`,
          "User-Agent": "abwaegen-cron-worker",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ ref: "main", inputs: { summary_date: "today" } }),
        signal: AbortSignal.timeout(DISPATCH_TIMEOUT_MS)
      });
      if (res.ok) {
        return { ok: true, status: res.status, repo, workflow, attempts: attempt + 1 };
      }
      const text = await res.text();
      last = { ok: false, status: res.status, error: text.slice(0, 500), attempts: attempt + 1 };
      const retryable = res.status === 408 || res.status === 429 || res.status >= 500;
      if (!retryable || attempt === DISPATCH_RETRIES) return last;
    } catch (e) {
      last = { ok: false, error: e?.message || String(e), attempts: attempt + 1 };
      if (attempt === DISPATCH_RETRIES) return last;
    }
    await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
  }
  return last || { ok: false, error: "Dispatch fehlgeschlagen" };
}

const AC_RATE = new Map(); // best-effort per isolate
const AC_RATE_MAX_KEYS = 5000;
function acRateLimit(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = 12;
  const key = String(ip || 'unknown');
  const arr = (AC_RATE.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) {
    // Do not grow the array further while the client is over the limit.
    AC_RATE.set(key, arr);
    return { ok: false, remaining: 0 };
  }
  arr.push(now);
  AC_RATE.set(key, arr);
  if (AC_RATE.size > AC_RATE_MAX_KEYS) {
    for (const [k, v] of AC_RATE) {
      if (!v.length || now - v[v.length - 1] > windowMs) AC_RATE.delete(k);
      if (AC_RATE.size <= AC_RATE_MAX_KEYS) break;
    }
    // Hard cap so a distributed burst cannot grow the map without bound.
    while (AC_RATE.size > AC_RATE_MAX_KEYS) AC_RATE.delete(AC_RATE.keys().next().value);
  }
  return { ok: true, remaining: max - arr.length };
}

async function acGlobalRateLimit(env, ip) {
  const limiter = env?.AC_RATE_LIMITER;
  if (!limiter || typeof limiter.limit !== 'function') return { ok: true, checked: false };
  try {
    const { success } = await limiter.limit({ key: String(ip || 'unknown') });
    return { ok: Boolean(success), checked: true };
  } catch (e) {
    console.error(JSON.stringify({ scope: 'argument-check', event: 'rate_limiter_error', message: e?.message || String(e) }));
    // Fail open to the local in-memory limit; the local limit still applies.
    return { ok: true, checked: false, error: true };
  }
}

function acLog(event, fields = {}) {
  console.log(JSON.stringify({ scope: 'argument-check', event, ...fields }));
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function jsonResponse(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS, ...extraHeaders }
  });
}

async function handleArgumentCheck(request, env) {
  if (request.method !== 'POST') {
    acLog('method_not_allowed', { method: request.method });
    return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405);
  }
  const origin = request.headers.get('origin');
  const requestOrigin = new URL(request.url).origin;
  if (origin && origin !== requestOrigin) {
    acLog('forbidden_origin', { origin });
    return jsonResponse({ ok: false, error: 'forbidden_origin' }, 403);
  }
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declaredLength) && declaredLength > 20000) {
    acLog('payload_too_large', { declaredLength });
    return jsonResponse({ ok: false, error: 'payload_too_large' }, 413);
  }
  const enabled = String(env?.ARGUMENT_CHECK_ENABLED || '').toLowerCase() === '1' || String(env?.ARGUMENT_CHECK_ENABLED || '').toLowerCase() === 'true';
  if (!enabled) {
    acLog('disabled');
    return jsonResponse({ ok: false, disabled: true, error: 'disabled', message: 'Der KI-Argument-Check ist derzeit nicht aktiviert.' }, 503);
  }

  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('x-forwarded-for') || 'unknown';
  const rl = acRateLimit(ip);
  if (!rl.ok) {
    acLog('rate_limited', { layer: 'local' });
    return jsonResponse({ ok: false, error: 'rate_limited', message: 'Zu viele Anfragen. Bitte später erneut versuchen.' }, 429);
  }
  const globalRl = await acGlobalRateLimit(env, ip);
  if (!globalRl.ok) {
    acLog('rate_limited', { layer: 'global' });
    return jsonResponse({ ok: false, error: 'rate_limited', message: 'Zu viele Anfragen. Bitte später erneut versuchen.' }, 429);
  }

  let body;
  try { body = await request.json(); } catch {
    acLog('bad_json');
    return jsonResponse({ ok: false, error: 'bad_json' }, 400);
  }
  const sanitized = sanitizeInput(body?.question);
  if (!sanitized.ok) {
    acLog('invalid_input', { reason: sanitized.reason });
    const msg = sanitized.reason === 'too_long' ? `Die Eingabe ist zu lang (maximal ${MAX_INPUT} Zeichen).` : 'Bitte gib eine Frage ein.';
    return jsonResponse({ ok: false, error: sanitized.reason, message: msg }, 400);
  }

  const abuse = detectAbuse(sanitized.value);
  if (abuse.blocked) {
    acLog('blocked', { kind: abuse.kind });
    return jsonResponse({ ok: true, mode: 'refusal', ki: true, answer: refusalForAbuse(abuse.kind), sources: [] });
  }

  const found = findRelevantSources(sanitized.value, { argumentTopics: argumentTopicsData.topics || [], sources: sourcesData.items || [] });
  if (!found.topics.length && !found.sources.length) {
    acLog('no_sources');
    return jsonResponse({ ok: true, mode: 'no_sources', ki: true, answer: 'Dazu habe ich keine belegten Quellen.', sources: [] });
  }

  if (!env?.AI || typeof env.AI.run !== 'function') {
    acLog('ai_unavailable');
    return jsonResponse({
      ok: false,
      error: 'ai_unavailable',
      message: 'KI ist auf diesem System nicht konfiguriert. Der Check kann nur mit aktivierter Workers-AI-Binding ausgeführt werden.',
      sources: found.sources
    }, 503);
  }

  const prompt = buildPrompt(sanitized.value, found);
  let answerText = '';
  try {
    const result = await env.AI.run(AI_MODEL, {
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user }
      ],
      temperature: 0.1,
      max_tokens: 500,
      ...AI_REQUEST_OPTIONS,
    });
    answerText = extractAiText(result);
  } catch (e) {
    acLog('ai_error', { message: e?.message || String(e) });
    return jsonResponse({ ok: false, error: 'ai_error', message: 'Die KI-Anfrage konnte nicht verarbeitet werden.' }, 502);
  }

  answerText = String(answerText || '').trim();
  if (!answerText) {
    acLog('no_sources', { reason: 'empty_ai_answer' });
    return jsonResponse({ ok: true, mode: 'no_sources', ki: true, answer: 'Dazu habe ich keine belegten Quellen.', sources: [] });
  }

  // Alle vom Prompt nutzbaren Claim-URLs erlauben, nicht nur die für die
  // Anzeige auf 8 gekappte Quellenliste.
  const validation = postValidateAnswer(answerText, found.allowedSources || found.sources);
  if (!validation.ok) {
    acLog('fallback', { reason: validation.reason || 'post_validation_failed' });
    return jsonResponse({
      ok: true,
      mode: 'fallback',
      ki: true,
      answer: 'Dazu habe ich keine belegten Quellen im eigenen Datenbestand, die diese Antwort sicher stützt.',
      sources: found.sources
    });
  }

  acLog('answer', { topics: found.topics.length, sources: found.sources.length });
  return jsonResponse({ ok: true, mode: 'answer', ki: true, answer: answerText, sources: found.sources, topics: found.topics.map(t => ({ slug: t.slug, question: t.question })) });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Manual protected test endpoint (only when a strong secret is configured).
    if (url.pathname === "/__scheduled-test") {
      const expected = env.CRON_TEST_TOKEN;
      const provided = request.headers.get("x-cron-test-token");
      const configured = typeof expected === 'string' && expected.length >= 24;
      if (!configured || !timingSafeEqual(provided || '', expected)) {
        return new Response("Not found", { status: 404, headers: { ...SECURITY_HEADERS, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
      }
      console.log(JSON.stringify({ scope: 'worker', event: 'scheduled_test_authorized' }));
      const result = await triggerGithubWorkflow(env);
      return jsonResponse(result, result.ok ? 200 : 500);
    }

    if (url.pathname === '/api/argument-check') {
      return handleArgumentCheck(request, env);
    }

    return withCacheAndSecurity(request, env);
  },

  async scheduled(event, env, ctx) {
    const cron = event?.cron || "";
    if (cron && !EXPECTED_CRONS.includes(cron)) {
      console.error(`[cron] Unerwarteter Zeitplan "${cron}" (erwartet ${EXPECTED_CRONS.join(', ')}). GitHub-Workflow wird nicht ausgelöst.`);
      return;
    }
    const scheduledTime = Number(event?.scheduledTime);
    if (!Number.isFinite(scheduledTime)) {
      console.error("[cron] scheduledTime fehlt oder ist ungültig. GitHub-Workflow wird nicht ausgelöst.");
      return;
    }
    const clock = berlinClock(scheduledTime);
    if (!clock || !isBriefUpdateSlot(scheduledTime)) {
      console.log(`[cron] Kein Brief-Update-Slot (${clock ? `${clock.label} Uhr Berlin` : 'unbekannte Zeit'}), daher übersprungen.`);
      return;
    }
    ctx.waitUntil((async () => {
      try {
        const result = await triggerGithubWorkflow(env);
        if (result.ok) {
          console.log(`[cron] GitHub-Workflow ausgelöst: ${result.repo}/${result.workflow} (HTTP ${result.status}, Versuch ${result.attempts || 1}, Cron ${cron || EXPECTED_CRONS[0]}, Berlin ${clock.label})`);
        } else if (result.skipped) {
          console.error(`[cron] GitHub-Workflow NICHT ausgelöst: ${result.reason}`);
        } else {
          console.error(`[cron] GitHub-Workflow-Auslösung fehlgeschlagen: HTTP ${result.status || "?"} ${result.error || ""} (Versuche: ${result.attempts || 1})`);
        }
      } catch (e) {
        console.error("[cron] Unerwarteter Fehler beim Auslösen des GitHub-Workflows:", e?.stack || e?.message || e);
        throw e;
      }
    })());
  }
};
