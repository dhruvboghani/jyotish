/* Usage: node scripts/keep-indexed.js Pages.csv
   Pages.csv: Search Console > Performance > Pages > Export. Keeps every page with 1+ clicks. */
const fs = require('fs'), path = require('path');
const rows = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).slice(1);
const keep = new Set();
for (const row of rows) {
  const [url, clicks] = row.split(',');
  if (+clicks > 0) keep.add(new URL(url.replace(/"/g, '')).pathname.slice(1));
}
if (!keep.size) throw new Error('No pages with clicks found. Check the CSV file.');
fs.writeFileSync(path.join(__dirname, '..', 'lib', 'keep-indexed.json'), JSON.stringify([...keep].sort(), null, 1) + '\n');
console.log(`Saved ${keep.size} pages to lib/keep-indexed.json`);
