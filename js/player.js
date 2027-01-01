import { $, $$, esc, rich, icon } from './ui.js';
import { art } from './art.js';
import { store } from './store.js';
import { learned, surprise, shuffle } from './memory.js';
import { sceneSound, stopSound } from './sound.js';
import { ask } from './quiz.js';
import { QUESTIONS, LINKS, byId } from '../data/index.js';

const say = t => t.replace(/\*\*/g, '').replace(/₱([\d,]+)/g, '$1 pesos').replace(/km\/h/g, 'kilometers per hour').replace(/\bOR\b/g, 'O.R.').replace(/\bPDC\b/g, 'P.D.C.').replace(/\bTDC\b/g, 'T.D.C.');
let voices = []; const synth = window.speechSynthesis;
if (synth) { const f = () => voices = synth.getVoices(); f(); synth.addEventListener?.('voiceschanged', f); }

export function player(root, id) {
  const ep = byId(id); if (!ep) { location.hash = '#/'; return () => {}; }
  const d = store.data, set = d.settings, N = ep.scenes.length, total = N + 1; // scenes + remember card
  let i = Math.min(d.place[id] || 0, N - 1), playing = set.auto, t0 = 0, spent = 0, len = 0, raf, token = 0, alive = true;
  root.innerHTML = `<section class="full player"><div class="ticks">${Array.from({ length: total }, () => '<i><b></b></i>').join('')}</div>
    <header class="bar over"><a href="#/" class="round" aria-label="Close episode">${icon('x')}</a><div class="eptitle"><small>${ep.series.name} episode ${ep.n}</small><strong>${esc(ep.title)}</strong></div>
    <button class="round" id="snd"></button><button class="round" id="pp"></button></header><div class="stagebox" id="st"></div></section>`;
  const st = $('#st', root), bars = $$('.ticks b', root), wl = 'wakeLock' in navigator;
  let lock; if (wl) navigator.wakeLock.request('screen').then(l => alive ? lock = l : l.release()).catch(() => {});
  const btns = () => { $('#pp', root).innerHTML = icon(playing ? 'pause' : 'play'); $('#pp', root).setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('#snd', root).innerHTML = icon(set.voice ? 'sound' : 'mute'); $('#snd', root).setAttribute('aria-label', set.voice ? 'Turn voice off' : 'Turn voice on'); };
  const quiet = () => { token++; synth?.cancel(); stopSound(); };
  const speak = text => {
    quiet(); if (!set.voice || !synth || !playing) return;
    const me = token, u = new SpeechSynthesisUtterance(say(text));
    u.voice = voices.find(v => /en[-_]PH/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || null; u.lang = u.voice?.lang || 'en-US'; u.rate = .98;
    u.onend = () => { if (alive && me === token && playing) setTimeout(() => me === token && alive && playing && go(1), 500); };
    u.onerror = () => { if (me === token) len = Math.max(len, spent + 4000); };
    len = Math.max(len, text.split(' ').length * 620 + 4000); // voice leads, this is only the safety net
    synth.speak(u);
  };
  const frame = now => {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(now - t0, 250); t0 = now; if (!playing || i >= total) return;
    spent += dt; if (bars[i]) bars[i].style.width = Math.min(100, spent / len * 100) + '%';
    if (spent >= len) go(1);
  };
  const draw = () => {
    spent = 0; bars.forEach((b, k) => b.style.width = k < i ? '100%' : '0');
    if (i < N) {
      d.place[id] = i; store.save();
      const [pic, text] = ep.scenes[i]; len = Math.max(5500, text.split(' ').length * 370 + 1800);
      st.innerHTML = `<div class="scene"><div class="pic">${art(pic, text.replace(/\*\*/g, ''), ep.series.id === 'car')}</div><p class="line">${rich(text)}</p></div><button class="tap l" aria-label="Previous scene"></button><button class="tap r" aria-label="Next scene"></button>`;
      $('.tap.l', st).onclick = () => go(-1); $('.tap.r', st).onclick = () => go(1); speak(text); sceneSound(pic);
    } else if (i === N) {
      const text = ep.remember.join('. '); len = 9e9;
      st.innerHTML = `<div class="keep"><h1>Remember this</h1><ol>${ep.remember.map(r => `<li>${esc(r)}</li>`).join('')}</ol><div class="stack"><button class="btn" id="ck">I've got it</button><button class="btn ghost" id="re">Watch again</button></div></div>`;
      bars[N].style.width = '100%';
      $('#ck', st).onclick = check; $('#re', st).onclick = () => { i = 0; draw(); };
      if (set.voice && playing) { quiet(); const u = new SpeechSynthesisUtterance(say('Remember this. ' + text)); u.voice = voices.find(v => /^en/i.test(v.lang)) || null; synth?.speak(u); }
    }
  };
  const go = n => { quiet(); i = Math.max(0, Math.min(N, i + n)); draw(); };
  const check = () => {
    quiet(); i = total; cancelAnimationFrame(raf);
    d.watched[id] = d.watched[id] || Date.now(); delete d.place[id]; store.active();
    const own = shuffle(ep.quiz.map((_, k) => QUESTIONS[`${id}#${k}`])).sort((a, b) => b.must - a.must);
    const old = surprise(id); learned(id); store.save();
    const list = shuffle([own[0], old || own[1]]); let k = 0;
    $('#pp', root).hidden = $('#snd', root).hidden = true;
    const nextQ = () => { if (k === list.length) return end(); st.scrollTop = 0; st.innerHTML = '<div class="qbox"></div>'; ask($('.qbox', st), list[k++], { done: nextQ }); };
    nextQ();
  };
  const end = () => {
    const at = ep.series.timeline.indexOf(ep), nx = ep.series.timeline[at + 1], [name, url] = LINKS[ep.link];
    const isTest = nx && nx.test, yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(ep.video);
    st.scrollTop = 0;
    st.innerHTML = `<div class="end"><p class="done">${icon('check')} Episode ${ep.n} watched</p>${nx ? `<a class="nextcard" href="#/${isTest ? 'test/' + nx.test : 'ep/' + nx.id}"><div class="pic">${art(isTest ? (ep.series.id === 'car' ? 'say:bea:Test time. Breathe.' : 'say:migs:Time for a test.') : nx.scenes[0][0], nx.title)}</div><div><small>${isTest ? 'Up next: a test' : 'Next episode'}</small><h1>${esc(nx.title)}</h1><p>${esc(nx.hook)}</p><span class="btn">${isTest ? 'Take the test' : 'Watch episode ' + nx.n}</span></div></a>` : `<h1>You finished the whole series.</h1><p>Now pass the mock exam three times.</p><a class="btn" href="#/test/${ep.series.mock}">Take the mock exam</a>`}
      <h2>Go deeper</h2><div class="links"><a href="${url}" target="_blank" rel="noopener">${icon('out')}<span>Read: ${esc(name)}</span></a><a href="${yt}" target="_blank" rel="noopener">${icon('out')}<span>Find videos on this lesson</span></a></div>
      <div class="stack"><button class="btn ghost" id="sv">${d.saved[id] ? 'Saved' : 'Save this episode'}</button><a class="btn ghost" href="#/">All episodes</a></div></div>`;
    $('#sv', st).onclick = e => { d.saved[id] ? delete d.saved[id] : d.saved[id] = true; store.save(); e.target.textContent = d.saved[id] ? 'Saved' : 'Save this episode'; };
  };
  $('#pp', root).onclick = () => { playing = !playing; btns(); if (playing) { if (i < N) { spent = 0; speak(ep.scenes[i][1]); } } else quiet(); };
  $('#snd', root).onclick = () => { set.voice = !set.voice; store.save(); btns(); if (set.voice && i < N) { playing = true; btns(); spent = 0; speak(ep.scenes[i][1]); } else { quiet(); } };
  const key = e => { if (i > N) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const vis = () => { if (document.hidden && playing) { playing = false; quiet(); btns(); } };
  addEventListener('keydown', key); document.addEventListener('visibilitychange', vis);
  btns(); draw(); t0 = performance.now(); raf = requestAnimationFrame(frame);
  return () => { alive = false; quiet(); cancelAnimationFrame(raf); lock?.release(); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); };
}
