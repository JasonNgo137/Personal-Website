import { readFile, saveFile, ensureBranch } from "./github.js";
// Pomodoros live in activity.json on a separate "activity" branch, so logging one doesn't rebuild the site.
// Changes wait in this browser until GitHub has them, so a bad connection never loses a pomodoro.
const BRANCH = "activity", FILE = "activity.json", OPS = "focus.ops", BASE = "focus.base";
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const starter = () => fetch(FILE, { cache: "no-cache" }).then(r => r.json());
export const waiting = () => load(OPS, []).length;
function apply(data, ops) {
  const d = structuredClone(data);
  for (const o of ops) {
    if (o.session && !d.sessions.some(s => s.id === o.session.id)) d.sessions.push(o.session);
    if (o.task) { const t = d.tasks.find(t => t.id === o.task.id); t ? Object.assign(t, o.task) : d.tasks.push(o.task); }
  }
  return d;
}
export const current = () => apply(load(BASE, { tasks: [], sessions: [] }), load(OPS, []));
export function change(op) { store(OPS, [...load(OPS, []), { ...op, key: crypto.randomUUID() }]); }
// What visitors see.
export async function publicData() {
  const r = await fetch(`https://raw.githubusercontent.com/JasonNgo137/Personal-Website/${BRANCH}/${FILE}`, { cache: "no-cache" });
  if (r.status === 404) return starter();
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
let busy;
export const sync = () => (busy ??= run().finally(() => (busy = null)));
async function run() {
  for (let tries = 0; ; tries++) {
    const file = await readFile(FILE, BRANCH), data = file ? JSON.parse(file.text) : await starter(), ops = load(OPS, []);
    if (!ops.length) return store(BASE, data);
    const next = apply(data, ops), n = ops.filter(o => o.session).length;
    let sha = file?.sha;
    if (!file) { await ensureBranch(BRANCH); sha = (await readFile(FILE, BRANCH))?.sha; }
    try { await saveFile(FILE, JSON.stringify(next, null, 1) + "\n", n ? `Log ${n} pomodoro${n > 1 ? "s" : ""}` : "Update classes", sha, BRANCH); }
    catch (e) { if (e.status === 409 && tries < 3) continue; throw e; } // another device saved first: read again and retry
    const done = new Set(ops.map(o => o.key));
    store(BASE, next); store(OPS, load(OPS, []).filter(o => !done.has(o.key)));
    if (!waiting()) return;
    tries = 0;
  }
}
