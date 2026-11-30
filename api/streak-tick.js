// Queues the streak-card workflow in the profile repository.
//
// GitHub's own cron has not fired for this account's workflows, so Vercel's
// daily cron is the reliable trigger; the workflow itself does the work and
// commits only when the numbers change. Vercel sends the CRON_SECRET value as
// a bearer token when that variable is set.

const OWNER = "RavaniRoshan";
const REPO = "RavaniRoshan";
const WORKFLOW = "streak.yml";

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");

  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ ok: false, error: "unauthorized" });
    return;
  }

  const token = process.env.PROFILE_STATS_TOKEN;
  if (!token) {
    res.status(500).json({ ok: false, error: "PROFILE_STATS_TOKEN is not configured" });
    return;
  }

  const queued = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW}/dispatches`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "content-type": "application/json",
        "user-agent": "roshan-s-digital-twin-cron",
      },
      body: JSON.stringify({ ref: "main" }),
    },
  );

  if (queued.status === 204) {
    res.status(202).json({ ok: true, queued: `${OWNER}/${REPO} ${WORKFLOW}@main` });
    return;
  }

  const detail = (await queued.text()).slice(0, 300);
  res.status(queued.status).json({ ok: false, dispatch: queued.status, detail });
}
