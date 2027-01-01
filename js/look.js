// Day and night colors, and text size. Saved per phone, not per learner. The palettes are at the top of css/app.css.
const KEY = 'taramaneho:look';
export const look = { theme: 'auto', size: 'normal' };
try { Object.assign(look, JSON.parse(localStorage.getItem(KEY))); } catch {}
const isNight = () => { const h = new Date().getHours(); return look.theme === 'night' || (look.theme === 'auto' && (h < 6 || h >= 18)); };
export function applyLook() {
  const n = isNight(), r = document.documentElement;
  r.dataset.theme = n ? 'night' : 'day'; r.dataset.size = look.size;
  const c = n ? '#15252D' : '#F3F6F4';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', c);
  try { window.TaraApp?.bars?.(c, !n); } catch {}
}
export function setLook(x) { Object.assign(look, x); try { localStorage.setItem(KEY, JSON.stringify(look)); } catch {} applyLook(); }
applyLook();
document.addEventListener('visibilitychange', () => { if (!document.hidden) applyLook(); });
setInterval(applyLook, 60000);
