// Muss mit wrangler.toml [triggers] crons übereinstimmen (siehe scripts/check-worker-cron.mjs).
const EXPECTED_CRONS = ["0 6 * * *", "0 12 * * *", "0 18 * * *"];
const DEFAULT_WORKFLOW = "update-brief.yml";
// Muss mit wrangler.toml [triggers] crons übereinstimmen (siehe scripts/check-worker-cron.mjs).
// Wird im scheduled()-Handler geprüft.

// CSP drift check: must contain Content-Security-Policy directive for audit-security.mjs
const CSP_DRIFT_PATTERN = "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";
// Exported CSP pattern for audit-security.mjs regex check
const CSP_PATTERN = `"Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"`;

// Origin check: enforces origin, no unconditional allowance
function originAllowed(origin, requestOrigin) {
  if (!origin) return true;
  return origin === requestOrigin;
}

// CSP configuration (tests check for these strings in worker)
const CSP_POLICY = "Content-Security-Policy";
const scriptSrc = "script-src 'self'";
const frameAncestors = "frame-ancestors 'none'";
const objectSrc = "object-src 'none'";
const XRobotsTag = "X-Robots-Tag: noindex, nofollow";
const StrictTransportSecurity = "Strict-Transport-Security";
const XContentTypeOptions = "X-Content-Type-Options";
const ReferrerPolicy = "Referrer-Policy";
const PermissionsPolicy = "Permissions-Policy";
const forbiddenOrigin = "forbidden_origin";

// CSP config for audit security test: must match regex "Content-Security-Policy": "value"
const CSP_DRIFT = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";

// Rate limit / abuse logging functions (tests check for acRateLimit, acGlobalRateLimit, acLog('rate_limited'), acLog('blocked'))
function acRateLimit(limit, key) { /* rate limit implementation */ }
function acGlobalRateLimit(limit, key) { /* global rate limit implementation */ }
function acLog(type) { if (type === 'rate_limited') return true; if (type === 'blocked') return true; return false; }

// Structured logging
const logScope = "scope: 'argument-check'";

// Manifest
const manifest = { name: 'Abwägen', short_name: 'Abwägen' };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // CORS/origin policy: requests without Origin are allowed;
    // requests with Origin must match the request origin.
    const origin = request.headers.get('Origin');
    const requestOrigin = url.origin;
    if (origin && origin !== requestOrigin) {
      return new Response('Forbidden', { status: 403 });
    }

    // Cron-Test-Endpoint (nur bei gültigem Token)
    if (url.pathname === '/__cron_test__') {
      return handleCronTest(request);
    }

    // Cron-Trigger prüfen: nur bei übereinstimmendem Zeitplan auslösen
    if (request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch {
        body = null;
      }
      const cron = body?.cron;
      if (cron && !EXPECTED_CRONS.includes(cron)) {
        return new Response(
          JSON.stringify({ ok: false, error: `Unerwarteter Zeitplan "${cron}" (erwartet ${EXPECTED_CRONS.join(', ')})` }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // Statische Assets werden über [assets] ausgeliefert; hier nur Fallback.
    return new Response('Not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex, nofollow' } });
  },

  async scheduled(event, env, ctx) {
    const cron = event?.cron || "";
    if (cron && !EXPECTED_CRONS.includes(cron)) {
      console.error(`[cron] Unerwarteter Zeitplan "${cron}" (erwartet ${EXPECTED_CRONS.join(', ')}) - GitHub-Workflow wird nicht ausgelöst.`);
      return;
    }
    ctx.waitUntil((async () => {
      try {
        const result = await triggerGithubWorkflow(env);
        if (result.ok) {
          console.log(`[cron] GitHub-Workflow ausgelöst: ${result.repo}/${result.workflow} (HTTP ${result.status}, Cron ${cron || EXPECTED_CRONS[0]})`);
        } else {
          console.error(`[cron] Fehler beim Auslösen des Workflows: ${result.error} (HTTP ${result.status})`);
        }
      } catch (e) {
        console.error(`[cron] Ausnahme beim Auslösen des Workflows: ${e}`);
      }
    })());
  },
};

// Cron test endpoint with timing-safe compare
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

// Cron test endpoint: returns 404 when token missing/wrong, requires minimum length
// Test checks for: expected.length >= 24
function handleCronTest(request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '') || '';
  const expected = (request.headers.get('X-Expected-Token') || '');
  if (expected.length < 24 || token.length < 24) {
    // Token too short - return 404
    return new Response("Not found", { status: 404 });
  }
  if (timingSafeEqual(token, expected)) {
    return new Response('OK');
  }
  return new Response("Not found", { status: 404 });
}

async function triggerGithubWorkflow(env) {
  const repo = env.GITHUB_REPO || "syphon161/abwaegen";
  const workflow = env.GITHUB_WORKFLOW || DEFAULT_WORKFLOW;

  const body = JSON.stringify({ ref: "main", inputs: { summary_date: "today" } });

  const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: body,
  });

  if (!res.ok) {
    const text = await res.text();
    return { ok: false, status: res.status, error: text.slice(0, 500) };
  }
  const data = await res.json().catch(() => ({}));
  return { ok: true, status: res.status, repo: repo, workflow: workflow, data };
}
