// Only used inside the Android app (APK). Gives the app a voice and a "save file" screen, which Android web views lack.
const app = window.TaraApp;
if (app) {
  let current = null, n = 0;
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.rate = 1; } };
  const synth = { getVoices: () => [], addEventListener() {}, speak(u) { current = u; u.id = String(++n); app.speak(u.text, u.id); }, cancel() { current = null; app.hush(); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.taraVoice = (id, ok) => { const u = current; if (!u || u.id !== id) return; current = null; ok ? u.onend?.() : u.onerror?.(); };
}
export const saveFile = app ? (name, text) => app.save(name, text) : null;
