// THE BACKBONE: who is learning, and what they have done.
// Screens never touch storage directly. They only use `store`. So when you want real accounts
// (email + password), write one new adapter with the same 4 functions and swap it in below.
// Step-by-step notes: docs/ACCOUNTS.md
const KEY = 'taramaneho:';
const LocalAdapter = {
  async listUsers() { return read(KEY + 'users') || []; },
  async saveUsers(users) { write(KEY + 'users', users); },
  async load(userId) { return read(KEY + 'user:' + userId); },
  async save(userId, data) { write(KEY + 'user:' + userId, data); },
};
const adapter = LocalAdapter;

const memory = {}; // used only if the browser blocks storage
function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return memory[k] || null; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { memory[k] = v; } }

// Passwords are never stored, only a scrambled form of them.
async function lock(password, salt = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')) {
  const t = new TextEncoder(), key = await crypto.subtle.importKey('raw', t.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode(salt), iterations: 150000 }, key, 256);
  return { salt, hash: [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('') };
}

export const SCHEMA = 1;
const fresh = () => ({
  schema: SCHEMA, started: Date.now(),
  watched: {},   // episode id -> time finished
  place: {},     // episode id -> scene index, to continue later
  saved: {},     // episode id -> true
  memory: {},    // question id -> { b: strength, w: times wrong, due, last }
  scores: [],    // { test, title, right, total, at }
  days: {},      // '2027-01-31' -> true, for the streak
  journey: {},   // license checklist
  settings: { auto: true, voice: false, fx: true, goal: 2, series: 'moto' },
  lastPop: 0,
});

export const store = {
  users: [], user: null, data: fresh(),
  async init() {
    this.users = await adapter.listUsers();
    const u = this.users.find(u => u.id === read(KEY + 'active'));
    if (u) await this.open(u); // still logged in from last time
  },
  async open(u) {
    this.user = u; write(KEY + 'active', u.id);
    const base = fresh(), old = await adapter.load(u.id);
    this.data = old ? { ...base, ...old, settings: { ...base.settings, ...old.settings } } : base;
    if (!old) await this.save();
  },
  find(name) { const n = name.trim().toLowerCase(); return this.users.find(u => u.name.toLowerCase() === n); },
  async create(name, password) {
    const old = this.find(name); if (old && old.hash) return false;
    if (old) { Object.assign(old, await lock(password)); await adapter.saveUsers(this.users); await this.open(old); return true; } // a learner added before passwords existed
    const u = { id: 'u' + Date.now().toString(36), name: name.trim(), ...await lock(password) };
    this.users.push(u); await adapter.saveUsers(this.users); await this.open(u); return true;
  },
  async login(name, password) {
    const u = this.find(name); if (!u || !u.hash || (await lock(password, u.salt)).hash !== u.hash) return false;
    await this.open(u); return true;
  },
  // people who used the app before accounts existed: give their progress a name and password
  async claim(name, password) {
    const other = this.find(name); if (other && other !== this.user) return false;
    Object.assign(this.user, { name: name.trim() }, await lock(password)); await adapter.saveUsers(this.users); return true;
  },
  logout() { this.user = null; this.data = fresh(); write(KEY + 'active', null); },
  async rename(name) { const o = this.find(name); if (o && o !== this.user) return false; this.user.name = name; await adapter.saveUsers(this.users); return true; },
  save() { return this.user ? adapter.save(this.user.id, this.data) : null; },
  today(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  active() { this.data.days[this.today()] = true; },
  streak() {
    let n = 0; const d = new Date();
    if (!this.data.days[this.today(d)]) d.setDate(d.getDate() - 1);
    while (this.data.days[this.today(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },
  backup() { return JSON.stringify({ app: 'TaraManeho', schema: SCHEMA, name: this.user.name, data: this.data }); },
  async restore(text) {
    const f = JSON.parse(text);
    if (f.app !== 'TaraManeho' || !f.data || typeof f.data.watched !== 'object' || typeof f.data.memory !== 'object' || !Array.isArray(f.data.scores)) throw new Error('not a backup');
    const base = fresh();
    this.data = { ...base, ...f.data, settings: { ...base.settings, ...f.data.settings } };
    await this.save();
  },
};
