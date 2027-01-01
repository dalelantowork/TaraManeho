// Small sounds made by the phone itself: no audio files, works offline. Turn off in Me > Sound effects.
import { store } from './store.js';
let ac, out;
function ctx() {
  if (!store.data.settings.fx) return null;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch { return null; }
}
function tone(f, at, len, { to = f, type = 'sine', vol = .2 } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function noise(at, len, freq, vol) {
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; f.type = 'lowpass'; f.frequency.value = freq; n.buffer = b;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .2); g.gain.linearRampToValueAtTime(.0001, t + len);
  n.connect(f).connect(g).connect(out); n.start(t);
}
const S = {
  tap: () => tone(520, 0, .07, { to: 660, vol: .09 }),
  right: () => { tone(660, 0, .14, { vol: .2 }); tone(990, .1, .26, { vol: .2 }); },
  wrong: () => tone(220, 0, .28, { to: 150, type: 'triangle', vol: .26 }),
  pass: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .34, { type: 'triangle', vol: .2 })),
  fail: () => [392, 349, 294].forEach((f, i) => tone(f, i * .18, .34, { type: 'triangle', vol: .16 })),
  flip: () => noise(0, .09, 2400, .16),
  engine: () => { for (let i = 0; i < 12; i++) tone(62 + i * 4, i * (.085 - i * .003), .07, { to: 50 + i * 3, type: 'sawtooth', vol: .13 }); },
  bike: () => { tone(2100, 0, .2, { vol: .07 }); tone(2100, .22, .32, { vol: .07 }); },
  rain: () => noise(0, 2.6, 1500, .13),
  siren: () => { for (let i = 0; i < 3; i++) { tone(620, i * .5, .26, { to: 900, vol: .08 }); tone(900, i * .5 + .25, .26, { to: 620, vol: .08 }); } },
  horn: () => { tone(415, 0, .22, { type: 'square', vol: .06 }); tone(523, 0, .22, { type: 'square', vol: .05 }); },
  blinker: () => { for (let i = 0; i < 4; i++) noise(i * .36, .035, i % 2 ? 1700 : 3000, .24); },
  sea: () => { noise(0, 2.4, 700, .18); noise(1.9, 2.4, 600, .14); },
  hum: () => tone(180, 0, 1.3, { to: 420, vol: .07 }),
};
export const play = k => { if (S[k] && ctx()) try { S[k](); } catch {} };
// Which sound a picture makes when its scene opens
const SCENES = [[/^ride:bike/, 'bike'], [/^ride|^cam|^brake/, 'engine'], [/^rain|^flood|^gap:wet/, 'rain'], [/^emer/, 'siren'], [/^dash:turn|^hand:/, 'blinker'], [/^sea/, 'sea'], [/^ev/, 'hum'], [/no-horn/, 'horn']];
export const sceneSound = pic => { const m = SCENES.find(([r]) => r.test(pic)); play(m ? m[1] : 'tap'); };
