// Run with: npm run check-data
// Lists directory entries and guide pages that haven't been checked in 6+ months,
// and entries missing a phone number or website.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MONTHS = 6;
const cutoff = new Date();
cutoff.setMonth(cutoff.getMonth() - MONTHS);
let problems = 0;

for (const state of readdirSync('src/data', { withFileTypes: true }).filter(d => d.isDirectory())) {
  const file = join('src/data', state.name, 'directory.json');
  let list;
  try { list = JSON.parse(readFileSync(file, 'utf8')); } catch { continue; }
  for (const d of list) {
    if (new Date(d.lastVerified) < cutoff) { console.log(`STALE  ${state.name}  ${d.name} (last checked ${d.lastVerified})`); problems++; }
    if (!d.phone && !d.website) { console.log(`NO CONTACT  ${state.name}  ${d.name}`); problems++; }
  }
}

const guideRoot = 'src/content/guides';
for (const state of readdirSync(guideRoot)) {
  for (const f of readdirSync(join(guideRoot, state)).filter(f => f.endsWith('.md'))) {
    const m = readFileSync(join(guideRoot, state, f), 'utf8').match(/^reviewed:\s*(\S+)/m);
    if (!m || new Date(m[1]) < cutoff) { console.log(`REVIEW  ${state}/${f} (${m ? 'last reviewed ' + m[1] : 'no reviewed date'})`); problems++; }
  }
}

const eventRoot = 'src/content/events';
const todayDay = new Date().toISOString().slice(0, 10);
for (const state of readdirSync(eventRoot)) {
  for (const f of readdirSync(join(eventRoot, state)).filter(f => f.endsWith('.md'))) {
    const src = readFileSync(join(eventRoot, state, f), 'utf8');
    const last = (src.match(/^endDate:\s*(\S+)/m) || src.match(/^date:\s*(\S+)/m) || [])[1];
    if (/^sample:\s*true/m.test(src)) { console.log(`SAMPLE EVENT  ${state}/${f} (delete before launch)`); problems++; }
    else if (last && last < todayDay) { console.log(`PAST EVENT  ${state}/${f} (ended ${last}; safe to delete)`); problems++; }
  }
}

console.log(problems ? `\n${problems} item(s) to look at.` : `All listings and guides checked within ${MONTHS} months.`);
