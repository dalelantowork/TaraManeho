export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rich = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const I = {
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21', x: 'M6 6l12 12M18 6 6 18', play: 'M7 4.5v15l12-7.5z', pause: 'M8 5v14M16 5v14',
  check: 'M4.5 12.5 10 18 20 6.5', save: 'M6 4h12v16l-6-4.5L6 20z', sound: 'M4 9.5v5h3.5L13 19V5L7.5 9.5zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', mute: 'M4 9.5v5h3.5L13 19V5L7.5 9.5zM17 9.5l5 5M22 9.5l-5 5',
  tv: 'M4 6h16v11H4zM9 21h6M10 9.3v4.4l4-2.2z', note: 'M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3', test: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM8.5 12l2.5 2.5 4.5-5', me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6', out: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5', back: 'M14.5 5 8 12l6.5 7',
};
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
export function toast(msg, action, fn) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action)}</button>` : ''}`; t.hidden = false;
  if (action) $('button', t).onclick = () => { t.hidden = true; fn(); };
  clearTimeout(toast.t); if (!action) toast.t = setTimeout(() => (t.hidden = true), 2600);
}
