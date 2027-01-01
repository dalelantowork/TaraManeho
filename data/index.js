import s1 from './season-1.js'; import s2 from './season-2.js'; import s3 from './season-3.js';
import s4 from './season-4.js'; import s5 from './season-5.js'; import s6 from './season-6.js';
import s7 from './season-7.js';
import extra from './season-extra.js';
import { LINKS } from './links.js';
import { SIGNS } from './signs.js';
// New season? Import it above and add it to this list. Everything else adjusts by itself.
export const SEASONS = [s1, s2, s3, s4, s5, s6, extra, s7];
export { LINKS, SIGNS };

export const EPISODES = [], TESTS = [], QUESTIONS = {}, TIMELINE = [];
let covered = [];
for (const s of SEASONS) for (const it of s.items) {
  it.season = s; TIMELINE.push(it);
  if (it.test) { it.covers = covered; covered = []; TESTS.push(it); continue; }
  it.n = EPISODES.length + 1; EPISODES.push(it); covered.push(it.id);
  const words = [...it.scenes.map(x => x[1]), ...it.remember].join(' ').split(/\s+/).length;
  it.mins = Math.max(1, Math.round((words / 125 + 0.4) * 2) / 2);
  it.quiz.forEach((q, i) => { const id = `${it.id}#${i}`; QUESTIONS[id] = { id, ep: it.id, q: q[0], a: q.slice(1, 5), why: q[5], must: !!q[6] }; });
}
// One picture question for every sign
SIGNS.forEach(([id, name, tip, kind]) => {
  const same = SIGNS.filter(x => x[0] !== id && x[3] === kind).map(x => x[1]);
  const pool = same.length >= 3 ? same : SIGNS.filter(x => x[0] !== id).map(x => x[1]);
  const at = SIGNS.findIndex(x => x[0] === id);
  const wrong = [0, 1, 2].map(k => pool[(at * 3 + k * 2 + 1) % pool.length]);
  QUESTIONS['sign#' + id] = { id: 'sign#' + id, sign: id, ep: kind === 'Warning' ? 'triangle' : kind === 'Order' ? 'redcircle' : 'blue', q: 'What does this sign mean?', a: [name, ...new Set(wrong)], why: tip + '.', must: true };
});
export const byId = id => EPISODES.find(e => e.id === id);
