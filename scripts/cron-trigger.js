/* Hostinger Node.js Cron runner.
   Usage in Hostinger hPanel (Node.js cron):
     scripts/cron-trigger.js morning
     scripts/cron-trigger.js reminders
   Reads CRON_SECRET and SITE_URL from --env-file automatically (no secrets in cron command). */
const job = process.argv[2];
const PATHS = {
  morning: '/api/cron-morning/',
  reminders: '/api/cron-reminders/'
};

const path = PATHS[job];
if (!path) {
  console.error('Usage: node scripts/cron-trigger.js <morning|reminders>');
  process.exit(1);
}

const secret = process.env.CRON_SECRET;
if (!secret) {
  console.error('Missing CRON_SECRET environment variable');
  process.exit(1);
}

const site = (process.env.SITE_URL || 'https://grahavanii.com').replace(/\/$/, '');
const url = site + path;

(async () => {
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${secret}` }
  });
  const text = await res.text();
  console.log(`${job}: ${res.status} ${text.slice(0, 500)}`);
  if (!res.ok) process.exit(1);
})().catch(err => {
  console.error(`${job} failed:`, err.message);
  process.exit(1);
});
