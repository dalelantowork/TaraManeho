// Road sign drawings, each in a 100x100 box.
const R = '#D7263D', B = '#1557B0', W = '#fff', K = '#17181c';
const ban = (inner, slash = true) => `<circle cx="50" cy="50" r="46" fill="${W}" stroke="${R}" stroke-width="9"/>${inner}${slash ? `<path d="M19 19 81 81" stroke="${R}" stroke-width="8"/>` : ''}`;
const must = inner => `<circle cx="50" cy="50" r="48" fill="${W}"/><circle cx="50" cy="50" r="45" fill="${B}"/>${inner}`;
const tri = inner => `<path d="M50 6 96 90H4Z" fill="${W}" stroke="${R}" stroke-width="9" stroke-linejoin="round"/>${inner}`;
const info = inner => `<rect x="5" y="5" width="90" height="90" rx="8" fill="${B}" stroke="${W}" stroke-width="3"/>${inner}`;
const ln = (d, c = K, w = 8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>`;
const fl = (d, c = K) => `<path d="${d}" fill="${c}"/>`;
const walker = (c, x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="50" cy="32" r="4" fill="${c}"/><path d="M50 42 48 58 58 78M48 58 38 78M50 44 62 54M50 44 39 55"/></g>`;
const car = (x, c) => `<g fill="${c}"><path d="M${x} 62v-14l4-12h14l4 12v14z"/><rect x="${x + 1}" y="60" width="5" height="7"/><rect x="${x + 16}" y="60" width="5" height="7"/></g>`;
const D = {
  stop: () => `<path d="M31 4h38l27 27v38L69 96H31L4 69V31Z" fill="${R}" stroke="${W}" stroke-width="4"/><text x="50" y="61" text-anchor="middle" font-size="31" font-weight="800" fill="${W}" font-family="Atkinson Next,Arial,sans-serif">STOP</text>`,
  yield: () => `<path d="M4 10H96L50 94Z" fill="${W}" stroke="${R}" stroke-width="10" stroke-linejoin="round"/>`,
  'no-entry': () => `<circle cx="50" cy="50" r="48" fill="${W}"/><circle cx="50" cy="50" r="45" fill="${R}"/><rect x="18" y="41" width="64" height="18" fill="${W}"/>`,
  'no-left': () => ban(ln('M62 76V44H40') + fl('M42 30v28L24 44z')),
  'no-right': () => ban(ln('M38 76V44H60') + fl('M58 30v28l18-14z')),
  'no-uturn': () => ban(ln('M65 76V44a14 14 0 0 0-28 0v14') + fl('M25 56h24L37 74z')),
  'no-overtaking': () => ban(car(24, R) + car(54, K), false),
  'no-horn': () => ban(fl('M26 44h10l26-14v40L36 56H26z') + ln('M70 40q7 10 0 20', K, 5)),
  'no-parking': () => `<circle cx="50" cy="50" r="46" fill="${B}" stroke="${R}" stroke-width="9"/><path d="M18 18 82 82" stroke="${R}" stroke-width="9"/>`,
  'no-stopping': () => `<circle cx="50" cy="50" r="46" fill="${B}" stroke="${R}" stroke-width="9"/><path d="M18 18 82 82M82 18 18 82" stroke="${R}" stroke-width="9"/>`,
  'speed-60': () => ban(`<text x="50" y="65" text-anchor="middle" font-size="43" font-weight="800" fill="${K}" font-family="Atkinson Next,Arial,sans-serif">60</text>`, false),
  'no-motor': () => ban(`<g fill="none" stroke="${K}" stroke-width="5"><circle cx="31" cy="60" r="9"/><circle cx="69" cy="60" r="9"/><path d="M31 60 42 47h18l9 13M58 47l-4-10h-6"/></g><circle cx="47" cy="30" r="5" fill="${K}"/><path d="M45 36 41 47 52 47" stroke="${K}" stroke-width="6" fill="none"/>`),
  'keep-right': () => must(ln('M32 30 62 60', W, 10) + fl('M72 70 45 66 68 43z', W)),
  'ahead-only': () => must(ln('M50 80V42', W, 11) + fl('M50 16 72 46H28z', W)),
  'turn-right': () => must(ln('M34 76V48H58', W, 11) + fl('M56 29v38l26-19z', W)),
  roundabout: () => must([0, 120, 240].map(a => `<g transform="rotate(${a} 50 50)">${ln('M68 32A26 26 0 0 0 38 27', W, 8)}${fl('M42 15v24L24 34z', W)}</g>`).join('')),
  warning: () => tri(fl('M45 34h10l-2 30h-6z') + `<circle cx="50" cy="74" r="5" fill="${K}"/>`),
  curve: () => tri(ln('M42 80V62q0-12 14-14') + fl('M52 36 70 45 56 60z')),
  crossroad: () => tri(ln('M50 34V82M32 62H68', K, 9)),
  slippery: () => tri(`<g transform="translate(-1 -6) scale(.95)">${car(42, K)}</g>` + ln('M40 68q8 4 0 8t2 7M60 68q8 4 0 8t2 7', K, 4)),
  children: () => tri(walker(K, 1, 14, .8) + walker(K, 22, 25, .68)),
  'ped-warning': () => tri(walker(K, 4, 10, .92) + ln('M28 85h8M44 85h8M60 85h8', K, 5)),
  signal: () => tri(`<rect x="41" y="30" width="18" height="50" rx="4" fill="${K}"/><circle cx="50" cy="39" r="6" fill="${R}"/><circle cx="50" cy="55" r="6" fill="#FFC23C"/><circle cx="50" cy="71" r="6" fill="#2FA84F"/>`),
  rail: () => tri(fl('M34 70V50h22v-10h12v30zM40 50V38h6v12z') + `<g fill="${K}"><circle cx="41" cy="74" r="6"/><circle cx="60" cy="74" r="6"/></g>`),
  hump: () => tri(fl('M26 76q10 0 15-10 9-16 18 0 5 10 15 10z')),
  narrow: () => tri(ln('M36 80V64l8-12V36M64 80V64l-8-12V36', K, 6)),
  works: () => tri(`<circle cx="46" cy="37" r="5" fill="${K}"/>` + ln('M44 44 38 58 48 66 44 80M40 56 32 80M42 48 56 58M50 52 64 72', K, 5) + fl('M58 80q8-16 20 0z')),
  parking: () => info(`<text x="50" y="76" text-anchor="middle" font-size="74" font-weight="800" fill="${W}" font-family="Atkinson Next,Arial,sans-serif">P</text>`),
  hospital: () => info(`<rect x="18" y="18" width="64" height="64" fill="${W}"/>` + fl('M42 26h16v16h16v16H58v16H42V58H26V42h16z', R)),
  'ped-info': () => info(`<path d="M50 14 86 84H14z" fill="${W}"/>` + walker(K, 9, 17, .8)),
};
export const sign = id => (D[id] || D.warning)();
export const signSvg = (id, label = 'Road sign') => `<svg viewBox="-3 -3 106 106" class="signpic" role="img" aria-label="${label}">${sign(id)}</svg>`;
export const hasSign = id => !!D[id];
