// Log in and create account. Accounts live on this phone; docs/ACCOUNTS.md explains moving them online.
import { $, esc } from './ui.js';
import { art } from './art.js';
import { store } from './store.js';

export const needsLogin = () => !store.user || !store.user.hash;
export function loginView(root, done) {
  let mode = store.user ? 'claim' : store.users.some(u => u.hash) ? 'login' : 'create';
  const text = {
    login: ['Welcome back', 'Log in to continue where you stopped.', 'Log in', 'No account yet?', 'Create account', 'create'],
    create: ['Create your account', 'Everyone gets their own progress and scores.', 'Create account', 'Already have an account?', 'Log in', 'login'],
    claim: ['Create your account', 'Your progress so far will be kept in it.', 'Create account', '', '', ''],
  };
  const paint = (name = '') => {
    const [h, p, go, q, alt, to] = text[mode], fresh = mode !== 'login';
    root.innerHTML = `<section class="login"><div class="pic">${art('ride:day', 'Tara riding her motor')}</div><div class="logbox"><p class="logo">TaraManeho</p><h1>${h}</h1><p class="dim">${p}</p>
      <form><label>Name<input id="un" name="username" autocomplete="username" autocapitalize="words" maxlength="24" required value="${esc(name)}"></label>
      <label>Password<input id="pw" name="password" type="password" autocomplete="${fresh ? 'new' : 'current'}-password" minlength="${fresh ? 4 : 1}" maxlength="64" required></label>
      <label class="show"><input type="checkbox" id="sh"> Show password</label><p class="bad" role="alert"></p><button class="btn">${go}</button></form>
      ${q ? `<p class="swap">${q} <button id="alt">${alt}</button></p>` : ''}${fresh ? '<p class="tip">Remember your password. It cannot be recovered, because it is only on this phone.</p>' : ''}</div></section>`;
    $('#sh').onchange = e => { $('#pw').type = e.target.checked ? 'text' : 'password'; };
    if (q) $('#alt').onclick = () => { const n = $('#un').value; mode = to; paint(n); };
    $('form', root).onsubmit = async e => {
      e.preventDefault(); const n = $('#un').value.trim(), w = $('#pw').value, b = $('form .btn', root), err = $('[role=alert]', root);
      if (!n) { err.textContent = 'Enter your name.'; return; }
      b.disabled = true; err.textContent = '';
      let ok = false; try { ok = await (mode === 'login' ? store.login(n, w) : mode === 'claim' ? store.claim(n, w) : store.create(n, w)); } catch { err.textContent = 'Could not save on this phone. Open the app from its https address.'; b.disabled = false; return; }
      if (ok) return done();
      b.disabled = false; err.textContent = mode === 'login' ? 'Wrong name or password.' : 'That name is taken. Choose another, or log in.';
    };
  };
  paint(store.user && store.user.name !== 'Rider' ? store.user.name : '');
}
