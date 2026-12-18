/**
 * Cloudflare Worker (static assets + scheduled cron trigger)
 *
 * - Serves static assets (Astro dist) via env.ASSETS
 * - Daily cron trigger calls GitHub Actions workflow_dispatch to refresh data
 *
 * Required secrets/vars (configure in Cloudflare dashboard / wrangler secret, NOT in repo):
 * - GITHUB_TOKEN: fine-grained PAT with Actions: Read and write (or repo workflow) for this repo
 * - GITHUB_REPO: "owner/repo" (optional, defaults to "syphon161/abwaegen")
 * - GITHUB_WORKFLOW: workflow file name (optional, defaults to "update-brief.yml")
 */

const DEFAULT_REPO = "syphon161/abwaegen";
const DEFAULT_WORKFLOW = "update-brief.yml";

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

    if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not found", { status: 404 });
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      const result = await triggerGithubWorkflow(env);
      console.log("scheduled data update trigger:", JSON.stringify(result));
    })());
  }
};
