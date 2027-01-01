import { $, $$, esc, icon } from './ui.js';
import { art, controls, cabin, PARTS } from './art.js';
import { signSvg } from './signs.js';
import { store } from './store.js';
import { record, shuffle, buildTest, PASS } from './memory.js';
import { TESTS, SEASONS, byId } from '../data/index.js';

const LETTERS = ['A', 'B', 'C', 'D'];
// One question. done(ok) runs when the person moves on. quiet = no feedback (real test).
export function ask(box, q, { quiet = false, next = 'Continue', done }) {
  const opts = shuffle(q.a);
  box.innerHTML = `${q.sign ? `<div class="askpic">${signSvg(q.sign, 'Which sign is this?')}</div>` : ''}<h2 class="askq">${esc(q.q)}</h2>
    <div class="opts">${opts.map((o, i) => `<button class="opt"><i>${LETTERS[i]}</i><span>${esc(o)}</span></button>`).join('')}</div><div class="verdict" aria-live="polite"></div>`;
  $$('.opt', box).forEach((b, i) => b.onclick = () => {
    const ok = opts[i] === q.a[0]; $$('.opt', box).forEach(x => x.disabled = true);
    record(q.id, ok);
    if (quiet) { b.classList.add('picked'); setTimeout(() => done(ok, opts[i]), 260); return; }
    b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('.opt', box)[opts.indexOf(q.a[0])].classList.add('right');
    $('.verdict', box).innerHTML = `<p><b>${ok ? 'Tama.' : 'Not that one.'}</b> ${esc(q.why)}</p><button class="btn">${next}</button>`;
    $('.verdict .btn', box).onclick = () => done(ok, opts[i]);
    $('.verdict .btn', box).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

export function testView(root, id) {
  const t = TESTS.find(x => x.test === id);
  const rs = SEASONS.find(s => 'r' + s.id === id);
  const info = rs ? ['Reviewer: ' + rs.title, rs.about + '. New mix every time.'] : {
    review: ['Random reviewer', 'Old topics, shuffled. Mostly the ones you have not seen for a while.'], mock: ['Mock LTO Exam: Motor', '40 questions in 40 minutes. No hints until the end.'],
    mockcar: ['Mock LTO Exam: Car', '40 questions in 40 minutes, car topics plus signs and road rules. No hints until the end.'], signs: ['Signs drill', '10 signs. Name each one.'], quick: ['Quick five', 'Five questions from what you have learned.'] }[id] || [t && t.title, t && t.hook];
  if (!info[0]) { location.hash = '#/tests'; return () => {}; }
  const qs = buildTest(t || id), misses = []; let i = 0, right = 0, tick, left = id.startsWith('mock') ? 2400 : 0, over = false;
  const top = `<header class="bar"><a href="#/tests" class="round" aria-label="Leave test">${icon('x')}</a><div class="prog"><span></span></div><output></output></header>`;
  root.innerHTML = `<section class="full">${top}<div class="stagebox"><div class="intro"><div class="introart">${art((t && t.series.id === 'car') || id === 'mockcar' || rs?.id[0] === 'c' ? 'say:bea:Seat belt on. Go!' : t ? 'say:migs:Ready?' : 'say:migs:No cheating.')}</div><h1>${esc(info[0])}</h1><p>${esc(info[1])}</p>${qs.length ? `<p class="dim">${qs.length} questions. Pass at 80%.</p><button class="btn" id="go">Start</button>` : '<p class="dim">Watch an episode first. Then there is something to ask.</p><a class="btn" href="#/">Choose an episode</a>'}</div></div></section>`;
  const box = $('.stagebox', root), out = $('output', root);
  const show = () => {
    if (i >= qs.length) return finish();
    $('.prog span', root).style.width = i / qs.length * 100 + '%'; if (!left) out.textContent = `${i + 1}/${qs.length}`;
    box.scrollTop = 0;
    ask(box, qs[i], { quiet: true, done: (ok, chose) => { if (over) return; ok ? right++ : misses.push([qs[i], chose]); i++; show(); } });
  };
  const finish = () => {
    if (over) return; over = true; clearInterval(tick);
    for (; i < qs.length; i++) misses.push([qs[i], null]);
    const pct = Math.round(right / qs.length * 100), pass = right / qs.length >= PASS;
    store.data.scores.push({ test: id, title: info[0], right, total: qs.length, at: Date.now() }); store.active(); store.save();
    $('.prog span', root).style.width = '100%'; out.textContent = '';
    box.scrollTop = 0;
    box.innerHTML = `<div class="result ${pass ? 'pass' : ''}"><div class="score">${pct}%</div><h1>${pass ? 'Passed.' : 'Not yet.'}</h1><p>${right} of ${qs.length} correct. ${pass ? (misses.length ? 'Look at what you missed, then move on.' : 'Perfect. Even Kuya Migs smiled.') : 'You need 80%. Here is what to fix, then try again.'}</p></div>
      ${misses.map(([q, c]) => { const e = byId(q.ep); return `<article class="fix">${q.sign ? signSvg(q.sign) : ''}<div><h3>${esc(q.q)}</h3>${c ? `<p class="bad">You chose: ${esc(c)}</p>` : '<p class="bad">Not answered</p>'}<p class="good">${esc(q.a[0])}</p><p>${esc(q.why)}</p><a href="#/ep/${e.id}">Watch ${e.series.name.toLowerCase()} episode ${e.n}: ${esc(e.title)}</a></div></article>`; }).join('')}
      <div class="stack"><button class="btn" id="again">${pass ? 'Take it again' : 'Try again'}</button><a class="btn ghost" href="#/">Back to episodes</a></div>`;
    $('#again').onclick = () => { stop(); stop = testView(root, id); };
  };
  const go = $('#go', root); if (go) go.onclick = () => {
    if (left) { const paint = () => out.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; paint(); tick = setInterval(() => { left--; paint(); if (left <= 0) finish(); }, 1000); }
    show();
  };
  let stop = () => { over = true; clearInterval(tick); };
  return () => stop();
}

// Find the Control: the picture is the quiz
export function controlView(root) {
  const car = store.data.settings.series === 'car', types = car ? { auto: 'Automatic', manual: 'Manual' } : { scooter: 'Scooter', manual: 'Manual' };
  let type = Object.keys(types)[0], order, k, right, tries, timer;
  const need = () => car ? ['brake', 'gas', 'hand', 'gearl', 'stalk', 'wiper', 'hazard', 'chorn', 'cstart', 'mirror', ...(type === 'manual' ? ['clutchp'] : [])] : type === 'manual' ? ['front', 'throttle', 'clutch', 'shift', 'foot', 'horn', 'turn', 'kill', 'start'] : ['front', 'rear', 'throttle', 'horn', 'turn', 'kill', 'start'];
  const start = () => { clearTimeout(timer); order = shuffle(need()); k = 0; right = 0; paint(); };
  const paint = () => {
    tries = 0;
    root.innerHTML = `<section class="full"><header class="bar"><a href="#/tests" class="round" aria-label="Leave game">${icon('x')}</a><div class="seg">${Object.entries(types).map(([t, n]) => `<button aria-pressed="${t === type}" data-t="${t}">${n}</button>`).join('')}</div><output>${Math.min(k + 1, order.length)}/${order.length}</output></header>
    <div class="stagebox game">${k < order.length ? `<h2 class="askq">Tap the ${PARTS[order[k]].toLowerCase()}</h2><svg viewBox="0 0 360 320" class="cockpit" role="group" aria-label="Controls">${(car ? cabin : controls)(type, '', false)}</svg><p class="verdict dim">${k ? '' : (car ? 'You are in the driver’s seat. Pedals are at the bottom.' : 'You are sitting on the motor, looking down at it. Left is your left.')}</p>`
      : `<div class="result ${right === order.length ? 'pass' : ''}"><div class="score">${right}/${order.length}</div><h1>${right === order.length ? 'Your hands know it.' : 'Again, until it is automatic.'}</h1><p>Do this daily. On the real road there is no time to look down.</p></div><div class="stack"><button class="btn" id="again">Play again</button><a class="btn ghost" href="#/tests">Back to tests</a></div>`}</div></section>`;
    $$('[data-t]', root).forEach(b => b.onclick = () => { type = b.dataset.t; start(); });
    const again = $('#again', root); if (again) again.onclick = start;
    let lock = false;
    $$('.part', root).forEach(p => p.onclick = () => {
      if (lock || (!car && p.dataset.part === 'mirror')) return;
      const v = $('.verdict', root);
      if (p.dataset.part === order[k]) { lock = true; if (!tries) right++; store.active(); store.save(); v.textContent = tries ? 'There it is.' : 'Tama.'; p.classList.add('hit'); timer = setTimeout(() => { k++; paint(); }, 650); }
      else { tries++; v.textContent = `That is the ${PARTS[p.dataset.part].toLowerCase()}. Try again.`; if (tries > 1) $(`[data-part="${order[k]}"]`, root).classList.add('hint'); }
    });
  };
  start(); return () => clearTimeout(timer);
}
