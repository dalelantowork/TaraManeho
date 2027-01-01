import s1 from './season-1.js'; import s2 from './season-2.js'; import s3 from './season-3.js';
import s4 from './season-4.js'; import s5 from './season-5.js'; import s6 from './season-6.js';
import s7 from './season-7.js';
import extra from './season-extra.js';
import { car1, car2, car3 } from './car-1.js';
import { car4, car5, car6 } from './car-2.js';
import { LINKS } from './links.js';
import { SIGNS } from './signs.js';
// Two series. A new season goes into one of these lists and everything else adjusts by itself.
// shared: seasons of the motor series that also count for car drivers (signs and right of way).
export const SERIES = [
  { id: 'moto', name: 'Motor', title: 'To the Sea', mock: 'mock', last: 'ev', seasons: [s1, s2, s3, s4, s5, s6, extra, s7], shared: [] },
  { id: 'car', name: 'Car', title: 'Lola’s Wish', mock: 'mockcar', seasons: [car1, car2, car3, car4, car5, car6], shared: [s3, s4] },
];
export const SEASONS = SERIES.flatMap(s => s.seasons);
export { LINKS, SIGNS };

export const EPISODES = [], TESTS = [], QUESTIONS = {};
for (const sr of SERIES) {
  let covered = []; sr.episodes = []; sr.tests = []; sr.timeline = [];
  for (const s of sr.seasons) for (const it of s.items) {
    it.season = s; it.series = sr; sr.timeline.push(it);
    if (it.test) { it.covers = covered; covered = []; sr.tests.push(it); TESTS.push(it); continue; }
    it.n = sr.episodes.length + 1; sr.episodes.push(it); EPISODES.push(it); covered.push(it.id);
    const words = [...it.scenes.map(x => x[1]), ...it.remember].join(' ').split(/\s+/).length;
    it.mins = Math.max(1, Math.round((words / 125 + 0.4) * 2) / 2);
    it.quiz.forEach((q, i) => { const id = `${it.id}#${i}`; QUESTIONS[id] = { id, ep: it.id, q: q[0], a: q.slice(1, 5), why: q[5], must: !!q[6] }; });
  }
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
