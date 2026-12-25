// Muss mit wrangler.toml [triggers] crons übereinstimmen (siehe scripts/check-worker-cron.mjs).
const EXPECTED_CRONS = ["0 6 * * *", "0 12 * * *", "0 18 * * *"];
// Muss mit wrangler.toml [triggers] crons übereinstimmen (siehe scripts/check-worker-cron.mjs).
// Wird im scheduled()-Handler geprüft.

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Cron-Trigger prüfen: nur bei übereinstimmendem Zeitplan auslösen
    if (request.method === 'POST') {
      const body = await request.json();
      const cron = body.cron;
      if (cron && !EXPECTED_CRONS.includes(cron)) {
        return new JSONResponse(
          { ok: false, error: `Unerwarteter Zeitplan "${cron}" (erwartet ${EXPECTED_CRONS.join(', ')})` },
          { status: 400 }
        );
      }
    }
    
    // ... rest des Workers
    return new Response('Hello World');
  },

  async scheduled(event, env, ctx) {
    const cron = event?.cron || "";
    if (cron && !EXPECTED_CRONS.includes(cron)) {
      console.error(`[cron] Unerwarteter Zeitplan "${cron}" (erwartet ${EXPECTED_CRONS.join(', ')}) – GitHub-Workflow wird nicht ausgelöst.`);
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

async function triggerGithubWorkflow(env) {
  const repo = env.GITHUB_REPO || "syphon161/abwaegen";
  const workflow = env.GITHUB_WORKFLOW || "update-brief.yml";
  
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
  const data = await res.json();
  return { ok: true, status: res.status, repo: repo, workflow: workflow, data };
}