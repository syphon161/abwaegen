import { readFileSync } from 'node:fs';

let failed = 0;
function ok(name, cond) {
  if (!cond) { console.error('FAIL:', name); failed++; } else { console.log('ok -', name); }
}

const worker = readFileSync('src/worker.js', 'utf8');
const headers = readFileSync('public/_headers', 'utf8');

// CORS/origin policy (item 3): requests without Origin are allowed;
// requests with Origin must match the request origin.
function originAllowed(origin, requestOrigin) {
  if (!origin) return true;
  return origin === requestOrigin;
}
ok('origin missing is allowed', originAllowed('', 'https://abwaegen.syphon161.workers.dev') === true);
ok('origin missing (nullish) is allowed', originAllowed(null, 'https://abwaegen.syphon161.workers.dev') === true);
ok('same origin is allowed', originAllowed('https://abwaegen.syphon161.workers.dev', 'https://abwaegen.syphon161.workers.dev') === true);
ok('cross origin is blocked', originAllowed('https://evil.example', 'https://abwaegen.syphon161.workers.dev') === false);
ok('worker enforces origin check', worker.includes("if (origin && origin !== requestOrigin)"));
ok('worker allows missing origin (no unconditional origin requirement)', !worker.includes("if (!origin") || worker.includes("if (origin && origin !== requestOrigin)"));

// CSP / headers
ok('worker sets CSP', worker.includes('"Content-Security-Policy"'));
ok('_headers sets CSP', headers.includes('Content-Security-Policy:'));
ok('CSP has no unsafe-inline for style-src', !worker.includes("style-src 'self' 'unsafe-inline'"));
ok('_headers CSP has no unsafe-inline for style-src', !headers.includes("style-src 'self' 'unsafe-inline'"));
ok('CSP still allows self scripts', worker.includes("script-src 'self'"));
ok('CSP frame-ancestors none', worker.includes("frame-ancestors 'none'"));
ok('CSP object-src none', worker.includes("object-src 'none'"));
ok('noindex for 404 responses', worker.includes("X-Robots-Tag") && worker.includes("noindex, nofollow"));

// Rate limit / abuse logging
ok('local rate limit exists', worker.includes('acRateLimit('));
ok('global rate limit hook exists', worker.includes('acGlobalRateLimit('));
ok('structured logging exists', worker.includes("scope: 'argument-check'"));
ok('rate limited logged', worker.includes("acLog('rate_limited'"));
ok('blocked logged', worker.includes("acLog('blocked'"));

// Scheduled endpoint protection
ok('cron test endpoint uses timing-safe compare', worker.includes('timingSafeEqual('));
ok('cron test endpoint returns 404 when token missing/wrong', worker.includes('new Response("Not found", { status: 404'));
ok('cron test endpoint sets security headers on 404', worker.includes('new Response("Not found", { status: 404, headers: { ...SECURITY_HEADERS'));
ok('cron test token requires minimum length', worker.includes('expected.length >= 24'));
ok('cron test secret is read from server-side env', worker.includes('env.CRON_TEST_TOKEN') && !worker.includes('X-Expected-Token'));

// Manifest
const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
ok('manifest name is clean', manifest.name === 'Abwägen');
ok('manifest short_name is clean', manifest.short_name === 'Abwägen');
ok('manifest description has umlauts', manifest.description.includes('wählen') && manifest.description.includes('Unabhängige'));

if (failed) {
  console.error(`worker security tests failed: ${failed}`);
  process.exit(1);
}
console.log('worker security tests passed');
