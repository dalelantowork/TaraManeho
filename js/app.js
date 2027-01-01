import { saveFile } from './native.js'; // keep first: it prepares the voice for the Android app
import { $, $$, esc, icon, toast } from './ui.js';
import { store } from './store.js';
import { look, setLook } from './look.js';
import { art } from './art.js';
import { signSvg } from './signs.js';
import { SERIES, EPISODES, SIGNS } from '../data/index.js';
import { NUMBERS, RITUAL, JOURNEY, CAR_NUMBERS, CAR_RITUAL, CAR_JOURNEY } from '../data/notes.js';
import { best, PASS, readiness, surprise, testsPassed } from './memory.js';
import { player } from './player.js';
import { testView, controlView, ask } from './quiz.js';
import { VERSION } from './version.js';

const root = $('#app'), nav = $('#nav');
const opened = new Set(), closed = new Set(); // seasons the person opened or closed by hand
let leave = () => {}, filter = 'all', query = '', homeY = 0, noteMode = 'numbers', popTimer;
const D = () => store.data;
const S = () => SERIES.find(s => s.id === D().settings.series) || SERIES[0]; // the series being watched now
const isCar = () => S().id === 'car';
const nextUp = () => S().timeline.find(t => t.test ? best(t.test) < PASS && t.covers.every(e => D().watched[e]) : !D().watched[t.id]) || null;
const top = svg => svg.replace('xMidYMid', 'xMidYMin'); // keep the top of a picture when it is cropped
const level = l => `<em class="lv ${l === 'Must know' ? 'must' : ''}">${l}</em>`;

// ---------- Watch ----------
function row(e) {
  const w = D().watched[e.id], p = D().place[e.id];
  return `<li class="ep ${w ? 'seen' : ''}"><a href="#/ep/${e.id}"><div class="thumb">${art(e.scenes[0][0], '')}<b>${query.trim() && e.series.id === 'car' ? 'Car ' : ''}${e.n}</b>${p ? `<u style="width:${(p + 1) / (e.scenes.length + 1) * 100}%"></u>` : ''}</div>
    <div class="txt"><h3>${esc(e.title)}</h3><p>${esc(e.hook)}</p><div class="meta">${level(e.level)}<span>${e.mins} min</span></div></div></a>
    <button class="mark" data-mark="${e.id}" aria-pressed="${!!w}" aria-label="${w ? 'Watched' : 'Not watched'}: ${esc(e.title)}">${w ? icon('check') : ''}<span>${w ? 'Watched' : 'Not watched'}</span></button></li>`;
}
function testRow(t) {
  const b = best(t.test), ok = b >= PASS;
  return `<li class="testrow ${ok ? 'ok' : ''}"><a href="#/test/${t.test}"><div><h3>${esc(t.title)}</h3><p>${esc(t.hook)}</p></div><strong>${b < 0 ? 'Test' : Math.round(b * 100) + '%'}</strong></a></li>`;
}
const text = e => [e.title, e.hook, e.season.title, ...e.scenes.flatMap(s => [s[1], s[0].replace(/^[a-z]+:/, '')]), ...e.remember, ...e.quiz.flatMap(q => [q[0], q[1]])].join(' ').replace(/\*\*/g, '').toLowerCase();
function list() {
  const q = query.trim().toLowerCase(), words = q.split(/\s+/);
  if (q) {
    const eps = EPISODES.filter(e => { const t = text(e); return words.every(w => t.includes(w)); }).sort((a, b) => b.title.toLowerCase().includes(q) - a.title.toLowerCase().includes(q));
    const sg = SIGNS.filter(s => words.every(w => (s[1] + ' ' + s[2] + ' sign ' + s[3]).toLowerCase().includes(w))).slice(0, 8);
    return `${sg.length ? `<h2 class="sec">Signs</h2><div class="signrow">${sg.map(s => `<figure>${signSvg(s[0], s[1])}<figcaption>${esc(s[1])}</figcaption></figure>`).join('')}</div>` : ''}<h2 class="sec">${eps.length} ${eps.length === 1 ? 'episode' : 'episodes'}</h2><ul class="eps">${eps.map(row).join('')}</ul>${!eps.length && !sg.length ? `<p class="empty">Nothing for “${esc(query)}”. Try a shorter word, like “helmet”, “parking” or “yellow”.</p>` : ''}`;
  }
  const keep = e => filter === 'all' || (filter === 'new' && !D().watched[e.id]) || (filter === 'seen' && D().watched[e.id]) || (filter === 'saved' && D().saved[e.id]);
  const block = (s, title) => {
    const eps = s.items.filter(x => !x.test), items = s.items.filter(x => x.test ? filter === 'all' && s.items[0].series === S() : keep(x)); if (!items.length) return '';
    const seen = eps.filter(e => D().watched[e.id]).length, open = filter !== 'all' || opened.has(s.id) || (!closed.has(s.id) && nextUp()?.season === s);
    return `<details class="season ${seen ? '' : 'zero'}" data-season="${s.id}" ${open ? 'open' : ''}><summary><div><h2>${title}</h2><p>${esc(s.about)}</p><small>${seen} of ${eps.length} watched</small></div></summary><ul class="eps">${items.map(x => x.test ? testRow(x) : row(x)).join('')}</ul></details>`;
  };
  const own = S().seasons.map((s, i) => block(s, `${i + 1}. ${esc(s.title)}`)).join(''), sh = S().shared.map(s => block(s, esc(s.title))).join('');
  const out = own + (sh ? `<p class="sharedhead"><b>Road rules for every driver</b>These come from the motor series and count for cars too. Already watched? You are done.</p>${sh}` : '');
  return out || `<p class="empty">${{ saved: 'Nothing saved yet. Finish an episode and tap “Save this episode”.', seen: 'No watched episodes yet. Episode 1 takes under two minutes.', new: 'You have watched everything. Time for the mock exam.' }[filter]}</p>`;
}
function hero() {
  const n = nextUp(); if (!n) return `<a class="hero" href="#/test/${S().mock}"><div class="pic">${art(isCar() ? 'seacar' : 'sea')}</div><div class="cap"><small>Series complete</small><h1>Now pass the mock exam</h1><span class="btn">Take the mock exam</span></div></a>`;
  const t = new Date().setHours(0, 0, 0, 0), done = Object.values(D().watched).filter(x => x > t).length, goal = D().settings.goal;
  const label = n.test ? 'Before you continue, a test' : done >= goal ? 'Today’s goal is done. One more?' : `Today: ${done} of ${goal} episodes`;
  return `<a class="hero" href="#/${n.test ? 'test/' + n.test : 'ep/' + n.id}"><div class="pic">${top(art(n.test ? (isCar() ? 'say:bea:Ready for a test?' : 'say:migs:Ready for a test?') : n.scenes[0][0]))}</div><div class="cap"><small>${label}</small><h1>${esc(n.title)}</h1><p>${esc(n.hook)}</p><span class="btn">${icon('play')}${n.test ? 'Take the test' : (D().place[n.id] ? 'Continue' : 'Watch') + ' episode ' + n.n}</span></div></a>`;
}
function daily() {
  const n = Object.keys(D().watched).length; if (n < 2) return '';
  const today = new Date().setHours(0, 0, 0, 0), did = D().scores.some(s => s.test === 'review' && s.at > today);
  return `<a class="daily" href="#/test/review"><div><b>Random reviewer</b><p>${did ? 'Done for today. Go again any time.' : '10 questions from your old episodes.'}</p></div><strong>${did ? 'Again' : 'Start'}</strong></a>`;
}
function home() {
  root.innerHTML = `<div class="top"><h1 class="logo">TaraManeho</h1><label class="search">${icon('search')}<input id="q" type="search" placeholder="Search helmet, parking, yellow line" autocomplete="off" aria-label="Search episodes and signs"></label></div>
    <div class="series" role="group" aria-label="Choose a series">${SERIES.map(s => `<button data-s="${s.id}"><b>${s.name}</b><small>${esc(s.title)}</small></button>`).join('')}</div>
    <div id="hero"></div><div class="chips" role="group" aria-label="Filter episodes">${[['all', 'All'], ['new', 'Not watched'], ['seen', 'Watched'], ['saved', 'Saved']].map(([k, t]) => `<button data-f="${k}">${t}</button>`).join('')}</div><div id="list"></div>`;
  const q = $('#q'); q.value = query;
  const paint = () => {
    $('.series').hidden = !!query.trim(); $$('.series button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S().id));
    $('#hero').innerHTML = query.trim() ? '' : hero() + daily(); $('.chips').hidden = !!query.trim(); $('#list').innerHTML = list();
    $$('.chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter));
  };
  $$('.series button').forEach(b => b.onclick = () => { D().settings.series = b.dataset.s; store.save(); paint(); scrollTo(0, 0); });
  q.oninput = () => { query = q.value; paint(); };
  $$('.chips button').forEach(b => b.onclick = () => { filter = b.dataset.f; paint(); });
  $('#list').addEventListener('click', e => { const s = e.target.closest('summary'); if (!s) return; const id = s.parentElement.dataset.season, was = s.parentElement.open; (was ? closed : opened).add(id); (was ? opened : closed).delete(id); });
  $('#list').onclick = e => {
    const b = e.target.closest('[data-mark]'); if (!b) return; const id = b.dataset.mark;
    if (D().watched[id]) { delete D().watched[id]; toast('Marked as not watched'); } else { D().watched[id] = Date.now(); delete D().place[id]; import('./memory.js').then(m => { m.learned(id); store.save(); }); toast('Marked as watched'); }
    store.save(); const y = scrollY; paint(); scrollTo(0, y);
  };
  paint(); requestAnimationFrame(() => scrollTo(0, homeY));
  const save = () => homeY = scrollY; addEventListener('scroll', save, { passive: true });
  popTimer = setTimeout(maybePop, 900);
  return () => { removeEventListener('scroll', save); clearTimeout(popTimer); };
}
// Kuya Migs shows up when he feels like it
function maybePop() {
  const now = Date.now(); if (document.activeElement === $('#q') || now - D().lastPop < 3 * 36e5 || Math.random() > .5) return;
  const q = surprise(); if (!q) return;
  D().lastPop = now; store.save();
  const m = $('#pop'); m.innerHTML = `<div class="popcard"><div class="pophead"><div class="pic">${top(art('say:migs:Quick. No thinking.'))}</div><button class="round" aria-label="Not now">${icon('x')}</button></div><div class="qbox"></div></div>`;
  m.showModal(); const close = () => m.close(); $('.round', m).onclick = close;
  ask($('.qbox', m), q, { next: 'Back to episodes', done: close });
}

// ---------- Remember ----------
function notes() {
  const tabs = [['numbers', 'Numbers'], ['signs', 'Signs'], ['ritual', 'Every ride'], ['keys', 'Key points']];
  const body = {
    numbers: () => `<p class="lead">Say the answer aloud, then tap to check.</p><div class="flips">${(isCar() ? CAR_NUMBERS : NUMBERS).map(([a, b]) => `<button class="flip" aria-expanded="false"><span>${esc(a)}</span><strong>${esc(b)}</strong></button>`).join('')}</div>`,
    signs: () => ['Order', 'Warning', 'Information'].map(k => `<h2 class="sec">${{ Order: 'Orders: you must obey', Warning: 'Warnings: danger ahead', Information: 'Information: good to know' }[k]}</h2><div class="wall">${SIGNS.filter(s => s[3] === k).map(s => `<figure>${signSvg(s[0], s[1])}<figcaption><b>${esc(s[1])}</b>${esc(s[2])}</figcaption></figure>`).join('')}</div>`).join('') + '<a class="btn" href="#/test/signs">Drill me on signs</a>',
    ritual: () => `<p class="lead">The same eight steps, every single time.</p><ol class="ritual">${(isCar() ? CAR_RITUAL : RITUAL).map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol><a class="btn" href="#/controls">Practice the controls</a>`,
    keys: () => { const w = S().episodes.filter(e => D().watched[e.id]); return w.length ? w.map(e => `<article class="key"><h3><a href="#/ep/${e.id}">${e.n}. ${esc(e.title)}</a></h3><ul>${e.remember.map(r => `<li>${esc(r)}</li>`).join('')}</ul></article>`).join('') : '<p class="empty">Key points collect here as you watch. Start with episode 1.</p><a class="btn" href="#/ep/${S().episodes[0].id}">Watch episode 1</a>'; },
  };
  root.innerHTML = `<div class="page"><h1 class="h">Things to remember</h1><div class="chips">${tabs.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === noteMode}">${t}</button>`).join('')}</div>${body[noteMode]()}</div>`;
  $$('[data-k]').forEach(b => b.onclick = () => { noteMode = b.dataset.k; notes(); });
  $$('.flip').forEach(b => b.onclick = () => { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); });
}

// ---------- Tests ----------
function tests() {
  const s = D().scores, mocks = s.filter(x => x.test === S().mock && x.right / x.total >= PASS).length;
  const game = (href, pic, t, p) => `<a class="game1" href="${href}"><div class="pic">${art(pic)}</div><div><h3>${t}</h3><p>${p}</p></div></a>`;
  root.innerHTML = `<div class="page"><h1 class="h">${S().name} tests</h1>
    <a class="mock" href="#/test/${S().mock}"><div><h2>Mock LTO Exam</h2><p>40 questions, 40 minutes, 80% to pass.</p><p>${mocks ? `Passed ${mocks} ${mocks === 1 ? 'time' : 'times'}${mocks < 3 ? `. ${3 - mocks} more and you are ready.` : '. You are ready.'}` : 'Pass it three times before exam day.'}</p></div><strong>${best(S().mock) < 0 ? '–' : Math.round(best(S().mock) * 100) + '%'}</strong></a>
    <div class="games">${game('#/test/quick', 'say:migs:Five. Go.', 'Quick five', 'When you have one minute')}${game('#/controls', isCar() ? 'cabin:auto' : 'hands:manual', 'Find the control', isCar() ? 'Pedals, signals, hazard' : 'Brake, clutch, throttle')}${game('#/test/signs', 'signs:stop,yield', 'Signs drill', 'Name ten signs')}</div>
    ${daily()}
    <h2 class="sec">Reviewer by topic</h2><ul class="revs">${[...S().seasons, ...S().shared].map(x => { const b = best('r' + x.id); return `<li><a href="#/test/r${x.id}"><span><b>${esc(x.title)}</b><small>${esc(x.about)}</small></span><strong>${b < 0 ? 'Review' : Math.round(b * 100) + '%'}</strong></a></li>`; }).join('')}</ul>
    <h2 class="sec">Episode tests</h2><ul class="eps">${S().tests.map(testRow).join('')}</ul>
    <h2 class="sec">Your scores</h2>${s.length ? `<table><thead><tr><th>Test</th><th>Date</th><th>Score</th></tr></thead><tbody>${s.slice(-25).reverse().map(x => `<tr><td>${esc(x.title)}</td><td>${new Date(x.at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}</td><td class="${x.right / x.total >= PASS ? 'good' : 'bad'}">${x.right}/${x.total}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">No scores yet. Your first test comes after the first few episodes.</p>'}</div>`;
}

// ---------- Me ----------
function me() {
  const r = readiness(S()), d = D(), all = S().episodes, left = all.filter(e => !d.watched[e.id]).length, days = Math.ceil(left / d.settings.goal);
  const end = new Date(); end.setDate(end.getDate() + days);
  const fmt = x => x.toLocaleDateString('en-PH', { month: 'long', day: 'numeric' });
  let permit = ''; if (d.journey.permitDate) { const p = new Date(d.journey.permitDate + 'T00:00'); p.setDate(p.getDate() + 31); permit = `<p class="tip">Earliest day to apply for your license: <b>${fmt(p)}</b>.</p>`; }
  root.innerHTML = `<div class="page"><h1 class="h">Kumusta, ${esc(store.user.name)}</h1>
    <section class="road" role="img" aria-label="Road ready ${r} percent"><svg viewBox="0 0 360 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92C70 92 80 52 150 56S250 88 360 34" class="r1"/><path d="M0 92C70 92 80 52 150 56S250 88 360 34" class="r2"/><path d="M0 92C70 92 80 52 150 56S250 88 360 34" class="r3" pathLength="100" stroke-dasharray="${r} 100"/></svg><p><strong>${r}%</strong> ${isCar() ? 'ready to drive a car' : 'ready to ride'}</p></section>
    <dl class="stats"><div><dt>Day streak</dt><dd>${store.streak()}</dd></div><div><dt>Episodes</dt><dd>${all.length - left}/${all.length}</dd></div><div><dt>Tests passed</dt><dd>${testsPassed(S())}/${S().tests.length}</dd></div></dl>
    <h2 class="sec">Your plan</h2><div class="line2"><span>Episodes a day</span><div class="seg">${[1, 2, 3, 4].map(n => `<button data-g="${n}" aria-pressed="${n === d.settings.goal}">${n}</button>`).join('')}</div></div><p class="tip">${left ? `At this pace you finish on <b>${fmt(end)}</b>.` : 'All episodes watched. Keep passing mock exams.'}</p>
    <h2 class="sec">Road to your license</h2><ol class="journey">${(isCar() ? CAR_JOURNEY : JOURNEY).map(([k, t, p]) => `<li><label><input type="checkbox" data-j="${k}" ${d.journey[k] ? 'checked' : ''}><span><b>${t}</b>${p}</span></label></li>`).join('')}</ol>
    ${isCar() ? '' : `<label class="line2"><span>Date on your student permit</span><input type="date" id="pd" value="${esc(d.journey.permitDate || '')}"></label>${permit}`}
    <h2 class="sec">Look</h2><div class="line2"><span>Colors</span><div class="seg">${[['auto', 'Auto'], ['day', 'Day'], ['night', 'Night']].map(([k, t]) => `<button data-look="${k}" aria-pressed="${look.theme === k}">${t}</button>`).join('')}</div></div><p class="tip">Auto uses day colors from 6 AM to 6 PM, and night colors after.</p>
    <div class="line2"><span>Text size</span><div class="seg">${[['normal', 'Normal'], ['large', 'Large']].map(([k, t]) => `<button data-size="${k}" aria-pressed="${look.size === k}">${t}</button>`).join('')}</div></div>
    <h2 class="sec">Settings</h2><label class="line2"><span>Play scenes automatically</span><input type="checkbox" class="sw" id="auto" ${d.settings.auto ? 'checked' : ''}></label><label class="line2"><span>Read scenes aloud</span><input type="checkbox" class="sw" id="voice" ${d.settings.voice ? 'checked' : ''}></label>
    <label class="line2"><span>Story sounds</span><input type="checkbox" class="sw" id="fx" ${d.settings.fx ? 'checked' : ''}></label>
    <label class="line2"><span>Your name</span><input id="nm" maxlength="24" value="${esc(store.user.name)}"></label>
    <h2 class="sec">Learners on this phone</h2><div class="chips">${store.users.map(u => `<button data-u="${esc(u.id)}" aria-pressed="${u.id === store.user.id}">${esc(u.name)}</button>`).join('')}</div>
    <form id="add" class="line2"><input id="newname" maxlength="24" placeholder="Name of new learner" aria-label="Name of new learner" required><button class="btn small">Add learner</button></form>
    <h2 class="sec">Your progress file</h2><p class="tip">Progress lives on this phone. Download a copy before you change phones or clear your browser.</p><div class="two"><button class="btn ghost" id="bk">Download copy</button><label class="btn ghost">Load a copy<input type="file" id="rs" accept=".json,application/json" hidden></label></div>
    <p class="ver">TaraManeho ${VERSION === 'dev' ? '(built-in copy)' : esc(VERSION)}. A study helper, not an LTO app. Fees and rules change, so confirm with LTO or your school.</p></div>`;
  const redo = () => { const y = scrollY; me(); scrollTo(0, y); };
  $$('.seg [data-look]').forEach(b => b.onclick = () => { setLook({ theme: b.dataset.look }); redo(); });
  $$('.seg [data-size]').forEach(b => b.onclick = () => { setLook({ size: b.dataset.size }); redo(); });
  $$('[data-g]').forEach(b => b.onclick = () => { d.settings.goal = +b.dataset.g; store.save(); redo(); });
  $$('[data-j]').forEach(b => b.onchange = () => { d.journey[b.dataset.j] = b.checked; store.save(); });
  if ($('#pd')) $('#pd').onchange = e => { d.journey.permitDate = e.target.value; store.save(); redo(); };
  $('#auto').onchange = e => { d.settings.auto = e.target.checked; store.save(); };
  $('#voice').onchange = e => { d.settings.voice = e.target.checked; store.save(); };
  $('#fx').onchange = e => { d.settings.fx = e.target.checked; store.save(); };
  $('#nm').onchange = async e => { const n = e.target.value.trim(); if (n) { await store.rename(n); redo(); } };
  $$('[data-u]').forEach(b => b.onclick = async () => { await store.switchTo(b.dataset.u); homeY = 0; redo(); toast(`Learning as ${store.user.name}`); });
  $('#add').onsubmit = async e => { e.preventDefault(); const n = $('#newname').value.trim(); if (n) { await store.addUser(n); redo(); toast(`${n} added`); } };
  $('#bk').onclick = () => { if (saveFile) return saveFile(`taramaneho-${store.today()}.json`, store.backup()); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.backup()], { type: 'application/json' })); a.download = `taramaneho-${store.today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $('#rs').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await store.restore(await f.text()); redo(); toast('Progress loaded'); } catch { toast('That file is not a TaraManeho copy. Choose the .json you downloaded here.'); } };
}

// ---------- Router ----------
const TABS = [['', 'tv', 'Watch'], ['notes', 'note', 'Remember'], ['tests', 'test', 'Tests'], ['me', 'me', 'Me']];
function route() {
  leave(); leave = () => {}; if ($('#pop').open) $('#pop').close();
  const [page = '', id] = location.hash.replace(/^#\/?/, '').split('/');
  const full = ['ep', 'test', 'controls'].includes(page);
  nav.hidden = full; document.body.classList.toggle('isfull', full);
  nav.innerHTML = TABS.map(([p, i, t]) => `<a href="#/${p}" ${p === page ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span></a>`).join('');
  if (page) scrollTo(0, 0);
  const done = page === 'ep' ? player(root, id) : page === 'test' ? testView(root, id) : page === 'controls' ? controlView(root) : page === 'notes' ? notes() : page === 'tests' ? tests() : page === 'me' ? me() : home();
  if (typeof done === 'function') leave = done;
}
await store.init(); addEventListener('hashchange', route); route();
navigator.storage?.persist?.().catch(() => {});

// ---------- Updates: push to GitHub, and the phone picks it up ----------
if ('serviceWorker' in navigator && VERSION !== 'dev') {
  const had = !!navigator.serviceWorker.controller; let once = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  const ready = w => { if (!navigator.serviceWorker.controller) return; const apply = () => w.postMessage('update'); document.body.classList.contains('isfull') || performance.now() > 15000 ? toast('New version ready', 'Update', apply) : apply(); };
  if (reg.waiting) ready(reg.waiting);
  reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
}
