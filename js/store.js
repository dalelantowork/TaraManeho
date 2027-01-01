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
    if (!this.users.length) { this.users = [{ id: 'me', name: 'Rider' }]; await adapter.saveUsers(this.users); }
    const active = read(KEY + 'active');
    await this.switchTo(this.users.some(u => u.id === active) ? active : this.users[0].id);
  },
  async switchTo(id) {
    this.user = this.users.find(u => u.id === id);
    write(KEY + 'active', id);
    const base = fresh(), old = await adapter.load(id);
    this.data = old ? { ...base, ...old, settings: { ...base.settings, ...old.settings } } : base;
    if (!old) await this.save();
  },
  async addUser(name) {
    const u = { id: 'u' + Date.now().toString(36), name };
    this.users.push(u); await adapter.saveUsers(this.users); await this.switchTo(u.id);
  },
  async rename(name) { this.user.name = name; await adapter.saveUsers(this.users); },
  save() { return adapter.save(this.user.id, this.data); },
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
