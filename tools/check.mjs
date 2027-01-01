// Runs before every deploy. If an episode has a mistake, nothing broken reaches your phone.
import { EPISODES, TESTS, QUESTIONS, LINKS, SIGNS } from '../data/index.js';
import { art } from '../js/art.js';
import { hasSign } from '../js/signs.js';
const bad = [], ids = new Set();
for (const e of EPISODES) {
  const at = `Episode "${e.title || e.id}"`;
  if (!e.id || ids.has(e.id)) bad.push(`${at}: id is missing or used twice`); ids.add(e.id);
  for (const k of ['title', 'hook', 'level', 'link', 'video']) if (!e[k]) bad.push(`${at}: "${k}" is missing`);
  if (!LINKS[e.link]) bad.push(`${at}: link "${e.link}" is not in data/links.js`);
  if (!e.scenes?.length || !e.remember?.length || e.quiz?.length < 2) bad.push(`${at}: needs scenes, remember, and at least 2 quiz lines`);
  e.scenes.forEach(([p, t], i) => {
    let svg = ''; try { svg = art(p); } catch {}
    if (!svg || /undefined|NaN/.test(svg)) bad.push(`${at}: scene ${i + 1} picture "${p}" does not exist`);
    if (!t) bad.push(`${at}: scene ${i + 1} has no words`);
  });
}
for (const q of Object.values(QUESTIONS)) if (q.a.length !== 4 || new Set(q.a).size !== 4 || q.a.some(x => !x) || !q.why) bad.push(`Question ${q.id}: needs 4 different answers and a reason`);
for (const s of SIGNS) if (!hasSign(s[0])) bad.push(`Sign "${s[0]}" has no drawing in js/signs.js`);
for (const t of TESTS) if (!t.covers.length) bad.push(`Test "${t.title}" has no episodes before it`);
if (bad.length) { console.error('Please fix:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`All good: ${EPISODES.length} episodes, ${TESTS.length} tests, ${Object.keys(QUESTIONS).length} questions.`);
