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
 */

const DEFAULT_REPO = "syphon161/abwaegen";
const DEFAULT_WORKFLOW = "update-brief.yml";

const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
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

async function triggerGithubWorkflow(env) {
  const repo = env.GITHUB_REPO || DEFAULT_REPO;
  const workflow = env.GITHUB_WORKFLOW || DEFAULT_WORKFLOW;
  const token = env.GITHUB_TOKEN;
  if (!token) {
    return { ok: false, skipped: true, reason: "GITHUB_TOKEN not configured" };
  }

  const url = `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": `Bearer ${token}`,
      "User-Agent": "abwaegen-cron-worker",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ ref: "main" })
  });

  if (!res.ok) {
    const text = await res.text();
    return { ok: false, status: res.status, error: text.slice(0, 500) };
  }
  return { ok: true, status: res.status, repo, workflow };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Manual protected test endpoint (only when a secret is configured).
    if (url.pathname === "/__scheduled-test") {
      const expected = env.CRON_TEST_TOKEN;
      const provided = request.headers.get("x-cron-test-token");
      if (!expected || provided !== expected) {
        return new Response("Not found", { status: 404 });
      }
      const result = await triggerGithubWorkflow(env);
      return Response.json(result, { status: result.ok ? 200 : 500 });
    }

    return withCacheAndSecurity(request, env);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      const result = await triggerGithubWorkflow(env);
      console.log("scheduled data update trigger:", JSON.stringify(result));
    })());
  }
};
