// Story sounds only: each plays once when its scene opens. Made by the phone itself, so no audio files and it works offline.
// Turn off in Me > Story sounds.
import { store } from './store.js';
let ac, now; // now = the sound playing at this moment
const rnd = (a, b) => a + Math.random() * (b - a);

function kit(c, bus) {
  const env = (g, t, a, hold, r, v) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + a + hold); g.gain.linearRampToValueAtTime(0, t + a + hold + r); };
  const filt = (type, f, q = .7) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const noiseSrc = len => { const b = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; return n; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); };
  // a horn is two slightly rough notes pushed through a small metal body
  const horn = (at, len, notes, body, vol) => { const g = c.createGain(), lp = filt('lowpass', body * 2.2), pk = filt('peaking', body, 1.4); pk.gain.value = 9; env(g, at, .012, len, .05, vol);
    notes.forEach(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(pk); o.start(at); o.stop(at + len + .1); }); chain(pk, lp, g, bus); };
  // an engine is a row of little explosions; faster means higher revs. revs = [[second, firings per second], ...]
  const engine = (at, revs, tone, vol, fadeOut = .4) => {
    const len = revs[revs.length - 1][0], sr = c.sampleRate, b = c.createBuffer(1, Math.ceil(sr * (len + .2)), sr), d = b.getChannelData(0);
    const rate = t => { for (let i = 1; i < revs.length; i++) if (t <= revs[i][0]) { const [a, x] = revs[i - 1], [z, y] = revs[i]; return x + (y - x) * (t - a) / (z - a || 1); } return revs[revs.length - 1][1]; };
    let t = 0; while (t < len) {
      const r = rate(t), p = Math.floor(t * sr), dur = Math.min(.045, 1.1 / r), n = Math.floor(dur * sr), hit = rnd(.8, 1), f = tone * (1 + r / 260);
      for (let i = 0; i < n && p + i < d.length; i++) { const s = i / sr, e = Math.exp(-s * 75); d[p + i] += hit * e * (Math.sin(6.283 * f * s) * .8 + Math.sin(6.283 * f * 2.03 * s) * .35 + (Math.random() * 2 - 1) * .22); }
      t += 1 / r * rnd(.97, 1.03);
    }
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; env(g, at, .06, Math.max(.01, len - .06 - fadeOut), fadeOut, vol); chain(src, filt('lowpass', 1500), filt('highpass', 45), g, bus); src.start(at);
  };
  const hiss = (at, len, type, f, q, vol, a = .05, r = .3) => { const n = noiseSrc(len), g = c.createGain(); env(g, at, a, Math.max(.01, len - a - r), r, vol); chain(n, filt(type, f, q), g, bus); n.start(at); };
  const glide = (at, type, pts, cut, vol, a = .03, r = .1) => { const o = c.createOscillator(), g = c.createGain(), len = pts[pts.length - 1][0]; o.type = type; pts.forEach(([t, f], i) => i ? o.frequency.linearRampToValueAtTime(f, at + t) : o.frequency.setValueAtTime(f, at)); env(g, at, a, Math.max(.01, len - a - r), r, vol); chain(o, filt('lowpass', cut), g, bus); o.start(at); o.stop(at + len + .1); };
  const click = (at, f, vol) => { const n = noiseSrc(.03), g = c.createGain(); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + .028); chain(n, filt('bandpass', f, 3), g, bus); n.start(at); };
  return {
    beep: t => { horn(t, .11, [430, 522], 1500, .16); horn(t + .2, .2, [430, 522], 1500, .16); },               // small motor: beep beep
    car: t => { horn(t, .5, [349, 440], 900, .2); },                                                                // car: one long honk
    truck: t => { horn(t, .9, [147, 185, 220], 480, .26); },                                                        // bus or truck
    ride: t => engine(t, [[0, 24], [.5, 26], [1.3, 62], [1.5, 46], [2.6, 78], [3, 74]], 92, .55, .7),              // motor pulls away, shifts once
    rev: t => engine(t, [[0, 22], [.5, 22], [.85, 82], [1.3, 30], [1.6, 30], [2, 96], [2.6, 26], [3, 22]], 92, .55), // idle, twist, twist
    start: t => { for (let i = 0; i < 6; i++) hiss(t + i * .11, .1, 'bandpass', 620, 4, .5, .01, .05); engine(t + .7, [[0, 34], [.3, 44], [.8, 24], [2, 22]], 92, .55); },
    loud: t => engine(t, [[0, 30], [.5, 100], [.9, 50], [1.3, 118], [1.9, 60], [2.6, 110], [2.9, 108]], 74, .7, .8),
    pass: t => { engine(t, [[0, 58], [1, 56], [2.2, 46]], 62, .5, .9); hiss(t + .2, 1.8, 'lowpass', 700, .5, .3, .8, .8); }, // something big goes by
    brake: t => { engine(t, [[0, 70], [.5, 66], [1, 26], [2, 22]], 92, .45); glide(t + .5, 'triangle', [[0, 1180], [.3, 1120], [.55, 980]], 2600, .09, .04, .2); hiss(t + .5, .6, 'bandpass', 1300, 2.5, .25, .05, .25); },
    bell: t => { for (const at of [0, .16, .5, .66]) [1865, 2790, 4435].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.09 / (i + 1), t + at); g.gain.exponentialRampToValueAtTime(.0006, t + at + .55); chain(o, g, bus); o.start(t + at); o.stop(t + at + .6); }); },
    blinker: t => { for (let i = 0; i < 6; i++) click(t + i * .37, i % 2 ? 1500 : 2300, .9); },
    siren: t => { for (let i = 0; i < 2; i++) glide(t + i * 1.5, 'triangle', [[0, 560], [.75, 1180], [1.5, 560]], 2400, .17, i ? .01 : .25, i ? .5 : .01); },
    whistle: t => { const w = (at, len) => { const o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); o.frequency.value = 2350; m.frequency.value = 38; mg.gain.value = 130; m.connect(mg); mg.connect(o.frequency); env(g, at, .02, len, .05, .11); chain(o, g, bus); hiss(at, len + .05, 'bandpass', 2400, 3, .1, .02, .05); [o, m].forEach(x => { x.start(at); x.stop(at + len + .1); }); }; w(t, .16); w(t + .3, .55); },
    train: t => { horn(t, .5, [311, 370, 440], 700, .17); horn(t + .7, 1.1, [311, 370, 440], 700, .17); },
    rain: t => { hiss(t, 4.5, 'bandpass', 2600, .4, .16, .6, 1.6); hiss(t, 4.5, 'lowpass', 500, .5, .22, .6, 1.6); for (let i = 0; i < 26; i++) click(t + rnd(.3, 3.9), rnd(1800, 4200), rnd(.1, .4)); },
    splash: t => { hiss(t, 3.2, 'lowpass', 620, .6, .5, .5, 1.4); hiss(t + .7, 1, 'bandpass', 1500, .6, .22, .12, .7); },
    buzz: t => { for (const at of [0, .5]) glide(t + at, 'square', [[0, 155], [.32, 155]], 420, .2, .01, .03); },
    crash: t => { glide(t, 'triangle', [[0, 1250], [.5, 940]], 2600, .1, .03, .06); hiss(t, .55, 'bandpass', 1300, 2, .3, .04, .06); hiss(t + .55, .7, 'lowpass', 900, .6, .9, .005, .6); for (let i = 0; i < 12; i++) click(t + .62 + i * i * .009, rnd(2600, 5200), .5); },
    drive: t => { engine(t, [[0, 30], [.6, 34], [1.5, 62], [1.7, 48], [3, 70]], 58, .6, .9); hiss(t + .4, 2.5, 'lowpass', 420, .5, .2, .9, .9); },   // car pulls away
    carstart: t => { for (let i = 0; i < 5; i++) hiss(t + i * .13, .12, 'bandpass', 430, 4, .5, .01, .06); engine(t + .7, [[0, 40], [.3, 50], [.9, 28], [2, 26]], 56, .6); },
    door: t => { hiss(t, .1, 'bandpass', 900, 2, .5, .004, .06); glide(t + .16, 'sine', [[0, 120], [.13, 62]], 400, .55, .004, .1); hiss(t + .16, .16, 'lowpass', 380, .7, .8, .004, .13); },
    belt: t => { hiss(t, .5, 'bandpass', 2600, 2, .12, .1, .2); click(t + .6, 1900, 1.4); click(t + .645, 3200, 1.2); },
    reverse: t => { engine(t, [[0, 32], [2.6, 34]], 58, .28); for (let i = 0; i < 5; i++) glide(t + .2 + i * .5, 'sine', [[0, 1050], [.24, 1050]], 3000, .12, .01, .02); },
    wet: t => { hiss(t, 4, 'bandpass', 2600, .4, .15, .5, 1.3); for (let i = 0; i < 4; i++) hiss(t + .3 + i * .85, .36, 'bandpass', i % 2 ? 520 : 680, 2.2, .3, .12, .16); engine(t, [[0, 36], [3.6, 38]], 58, .25); },
    ready: t => { glide(t, 'sine', [[0, 660], [.16, 660]], 3000, .12, .01, .08); glide(t + .18, 'sine', [[0, 990], [.35, 990]], 3000, .12, .01, .28); },
    sea: t => { hiss(t, 2.6, 'lowpass', 800, .4, .45, 1.1, 1.3); hiss(t + 2.1, 3, 'lowpass', 650, .4, .38, 1.2, 1.6); },
    ev: t => { glide(t, 'sine', [[0, 170], [1.8, 520], [2.3, 540]], 1200, .12, .3, .6); glide(t, 'triangle', [[0, 342], [1.8, 1046], [2.3, 1080]], 1600, .035, .3, .6); hiss(t, 2.3, 'lowpass', 500, .5, .16, .9, .8); },
  };
}

// Which sound belongs to which picture. First match wins. Anything not listed is silent.
const SCENES = [
  [/^drive:back|^revturn|^parkp:[23]|^parkl:[23]|^gear:auto:R/, 'reverse'], [/^drive:rain|^hydro/, 'wet'], [/^drive|^explane|^mergeart|^lanepos|^hill:start|^three|^gear:auto:D|^gear:manual/, 'drive'], [/^floodcar/, 'splash'],
  [/^belt|^cseatart/, 'belt'], [/^door/, 'door'], [/^cabin.*(hazard|stalk)|^ewd/, 'blinker'], [/^cabin.*(brake|clutchp)/, 'carstart'], [/^cabin.*gas|^regen/, 'ev'], [/^charge/, 'ready'], [/^zipper|^lanes:car/, 'car'], [/^seacar/, 'sea'],
  [/^ride:bike/, 'bell'], [/^ride:boy/, 'loud'], [/^ride/, 'ride'], [/^parked:From/, 'start'], [/^hands:.*throttle/, 'rev'], [/^hands:.*(kill)/, 'start'],
  [/^brake|^hands:.*both/, 'brake'], [/^dash:turn|^hand:/, 'blinker'], [/^enforcer/, 'whistle'], [/^emer/, 'siren'], [/rail/, 'train'], [/^x:(right-first|stop-sign|left-turn)/, 'car'], [/^x:/, 'blinker'],
  [/^round/, 'beep'], [/^ybox/, 'car'], [/^over:ok/, 'pass'], [/^over:hill/, 'car'], [/^over:right|^blind:truck/, 'truck'], [/^blind:car/, 'beep'], [/^signs:.*no-horn/, 'beep'],
  [/^lanes|^cam|^corner/, 'ride'], [/^rain|^gap:wet/, 'rain'], [/^flood/, 'splash'], [/^phone/, 'buzz'], [/^crash/, 'crash'], [/^cones/, 'ride'], [/^sea/, 'sea'], [/^ev/, 'ev'],
];
// Loudness of each sound, so none is louder than the rest
const LEVEL = { beep: .7, car: .55, truck: .34, loud: .55, train: .5, pass: 1.1, bell: 2, blinker: 1.7, siren: 1.7, whistle: 1.9, rain: 1.7, splash: 1.4, buzz: 1.2, sea: 2, ev: 1.6, door: .8, belt: 1.5, reverse: 1.3, wet: 1.5, ready: 1.8 };
export const soundFor = pic => (SCENES.find(([r]) => r.test(pic)) || [])[1];
export const render = (c, name) => { const g = c.createGain(); g.gain.value = LEVEL[name] || 1; g.connect(c.destination); kit(c, g)[name](.02); }; // used by tests
export function stopSound() { if (!now) return; const g = now; now = null; try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .04); setTimeout(() => g.disconnect(), 400); } catch {} }
export function sceneSound(pic) {
  stopSound(); const name = soundFor(pic); if (!name || !store.data.settings.fx) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const go = () => { now = ac.createGain(); now.gain.value = (store.data.settings.voice ? .3 : .75) * (LEVEL[name] || 1); now.connect(ac.destination); kit(ac, now)[name](ac.currentTime + .05); };
    ac.state === 'running' ? go() : ac.resume().then(go).catch(() => {});
  } catch {}
}
