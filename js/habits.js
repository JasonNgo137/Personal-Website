import { requireLogin } from "./login.js";
import { dayOf } from "./stats.js";
// Habits stay in this browser on purpose: the site's repo is public, and habits can be personal.
const $ = s => document.querySelector(s), KEY = "habits", DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const load = () => { try { return { habits: [], done: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { habits: [], done: {} }; } };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const monday = d => shift(d, -((d.getDay() + 6) % 7));
const short = d => d.toLocaleDateString("en", { month: "short", day: "numeric" });
let back = 0; // weeks before this one
function edit(fn) { const d = load(); fn(d); localStorage.setItem(KEY, JSON.stringify(d)); draw(); }
function draw() {
  const { habits, done } = load(), now = new Date(), today = dayOf(now), start = shift(monday(now), -7 * back), days = DAYS.map((_, i) => shift(start, i));
  $("#week").textContent = back === 0 ? "This week" : back === 1 ? "Last week" : `${short(days[0])} to ${short(days[6])}`;
  $("#later").disabled = back === 0; $("#empty").hidden = !!habits.length;
  const focused = document.activeElement?.dataset?.cell;
  $("#habits").replaceChildren(...habits.map(h => {
    const ticks = done[h.id] || {}, n = days.filter(d => ticks[dayOf(d)]).length, li = el("li"), head = el("div", "habit-head"), row = el("div", "days"), gone = el("button", "gone", "Remove");
    gone.type = "button"; gone.setAttribute("aria-label", `Remove ${h.name}`);
    gone.onclick = () => { if (confirm(`Remove ${h.name} and all its check marks? This can’t be undone.`)) edit(d => { d.habits = d.habits.filter(x => x.id !== h.id); delete d.done[h.id]; }); };
    head.append(el("h2", "", h.name), el("p", n >= h.goal ? "met" : "", n >= h.goal ? `Goal met: ${n} of ${h.goal}` : `${n} of ${h.goal}`), gone);
    days.forEach((d, i) => {
      const day = dayOf(d), b = el("button", day === today ? "today" : ""); b.type = "button"; b.dataset.cell = h.id + day;
      b.append(el("span", "", DAYS[i]), el("strong", "", d.getDate())); b.setAttribute("aria-pressed", !!ticks[day]); b.setAttribute("aria-label", `${h.name}, ${DAYS[i]} ${short(d)}`);
      b.disabled = day > today;
      b.onclick = () => edit(x => { const t = (x.done[h.id] ??= {}); t[day] ? delete t[day] : (t[day] = 1); });
      row.append(b);
    });
    li.append(head, row); return li;
  }));
  if (focused) document.querySelector(`[data-cell="${CSS.escape(focused)}"]`)?.focus();
}
requireLogin(() => {
  $("#earlier").onclick = () => { back++; draw(); };
  $("#later").onclick = () => { back = Math.max(0, back - 1); draw(); };
  $("#add-habit").onsubmit = e => {
    e.preventDefault(); const name = $("#habit-name").value.trim(); if (!name) return;
    const goal = Number($("#habit-goal").value); edit(d => d.habits.push({ id: crypto.randomUUID().slice(0, 8), name, goal })); e.target.reset(); $("#habit-name").focus();
  };
  addEventListener("storage", e => { if (e.key === KEY) draw(); });
  addEventListener("visibilitychange", () => { if (!document.hidden) draw(); }); // a new day may have started
  draw();
});
