// The quiet memory engine. Missed questions come back at random moments, unannounced.
import { store } from './store.js';
import { QUESTIONS, EPISODES, SEASONS, SERIES } from '../data/index.js';
const HOUR = 36e5, DAY = 24 * HOUR;
const GAPS = [0.5, 1, 3, 7, 14, 30]; // days until a question returns, by strength
const rnd = (a, b) => a + Math.random() * (b - a);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ofEpisode = ep => Object.values(QUESTIONS).filter(q => q.ep === ep);

export function record(id, ok) {
  const now = Date.now(), m = store.data.memory[id] || { b: 0, w: 0, last: 0 };
  if (ok) { if (now - m.last > 6 * HOUR || !m.last) m.b = Math.min(m.b + 1, 5); }
  else { m.b = 0; m.w++; }
  const q = QUESTIONS[id];
  m.due = now + (ok ? GAPS[m.b] * (q && q.must ? .7 : 1) * DAY * rnd(.7, 1.3) : rnd(.4, 20) * HOUR);
  m.last = now; store.data.memory[id] = m;
  store.active(); store.save();
}
export function learned(ep) { // after watching, its questions start circulating
  for (const q of ofEpisode(ep)) if (!store.data.memory[q.id]) store.data.memory[q.id] = { b: 0, w: 0, last: 0, due: Date.now() + rnd(.8, 4) * DAY };
}
export function surprise(not = '') {
  const now = Date.now();
  const due = Object.entries(store.data.memory).filter(([id, m]) => QUESTIONS[id] && QUESTIONS[id].ep !== not && m.due <= now);
  if (!due.length) return null;
  let r = Math.random() * due.reduce((s, [, m]) => s + 1 + m.w * 2, 0);
  for (const [id, m] of due) if ((r -= 1 + m.w * 2) <= 0) return QUESTIONS[id];
  return QUESTIONS[due[0][0]];
}
const mixIn = (have, n) => { // weakest first, from anything already met
  const ids = new Set(have.map(q => q.id));
  return Object.entries(store.data.memory).filter(([id]) => QUESTIONS[id] && !ids.has(id))
    .map(([id, m]) => [id, m.w * 2 - m.b + Math.random() * 2]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => QUESTIONS[id]);
};
export function buildTest(t) {
  if (t === 'mock' || t === 'mockcar') {
    // the car exam mixes the car series with the road rules every driver must know
    const sr = SERIES.find(x => x.mock === t), eps = new Set([...sr.episodes, ...sr.shared.flatMap(s => s.items.filter(x => x.quiz))].map(e => e.id)); eps.delete('ev');
    if (t === 'mockcar') ['papers', 'kotse', 'ugali', 'renew', 'fines', 'crash', 'redcircle', 'triangle', 'blue'].forEach(x => eps.add(x));
    const all = Object.values(QUESTIONS).filter(q => eps.has(q.ep));
    const signs = shuffle(all.filter(q => q.sign)).slice(0, 10), rest = all.filter(q => !q.sign);
    const must = shuffle(rest.filter(q => q.must)).slice(0, 22), got = new Set(must);
    return shuffle([...signs, ...must, ...shuffle(rest.filter(q => !got.has(q))).slice(0, 8)]);
  }
  if (t === 'signs') return shuffle(Object.values(QUESTIONS).filter(q => q.sign)).slice(0, 10);
  if (t === 'quick') { const s = []; for (let i = 0; i < 20 && s.length < 5; i++) { const q = surprise(); if (q && !s.includes(q)) s.push(q); } return shuffle([...s, ...mixIn(s, 5 - s.length)]); }
  if (t === 'review') return review(10);
  if (/^r[sc]\d+$/.test(t)) { const s = SEASONS.find(x => 'r' + x.id === t); return s ? shuffle(s.items.filter(x => x.quiz).flatMap(e => ofEpisode(e.id))).slice(0, 10) : []; }
  const own = shuffle(t.covers.flatMap(ofEpisode)).sort((a, b) => b.must - a.must).slice(0, 8);
  const old = mixIn(t.covers.flatMap(ofEpisode), 3);
  const extra = shuffle(t.covers.flatMap(ofEpisode).filter(q => !own.includes(q))).slice(0, Math.max(0, 10 - own.length - old.length));
  return shuffle([...own, ...old, ...extra]).slice(0, 10);
}
// Random reviewer: anything from watched episodes. Topics not seen for the longest come up most, and weak ones too.
function review(n) {
  const now = Date.now(), seen = Object.values(QUESTIONS).filter(q => store.data.watched[q.ep]);
  return shuffle(seen.map(q => { const m = store.data.memory[q.id] || { b: 0, w: 0, last: 0 }, days = Math.min((now - (m.last || store.data.watched[q.ep])) / DAY, 30);
    return [q, Math.random() * (1 + days * .5 + m.w * .8 + (q.must ? .5 : 0))]; }).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]));
}
export const PASS = .8;
export const best = id => store.data.scores.filter(s => s.test === id).reduce((m, s) => Math.max(m, s.right / s.total), -1);
export function readiness(sr) {
  const d = store.data, eps = [...sr.episodes, ...sr.shared.flatMap(s => s.items.filter(x => x.quiz))].filter(e => e.id !== 'ev'), ids = new Set(eps.map(e => e.id)), musts = Object.values(QUESTIONS).filter(q => q.must && ids.has(q.ep));
  const seen = eps.filter(e => d.watched[e.id]).length / eps.length;
  const strong = musts.reduce((s, q) => s + Math.min((d.memory[q.id] || { b: 0 }).b, 3) / 3, 0) / musts.length;
  const mocks = d.scores.filter(s => s.test === sr.mock).slice(-3);
  const mock = [0, 1, 2].reduce((s, i) => s + (mocks[i] ? Math.min(1, mocks[i].right / mocks[i].total / PASS) : 0), 0) / 3;
  return Math.round((seen * .35 + strong * .35 + mock * .3) * 100);
}
export const testsPassed = sr => sr.tests.filter(t => best(t.test) >= PASS).length;
