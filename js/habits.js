import { ask } from "./ask.js";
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
// One small chart per habit. Drawn from this browser's data only.
function drawStats(habits, done) {
  const root = $("#stats"); root.hidden = !habits.length; if (!habits.length) return root.replaceChildren();
  const now = new Date(), WEEKS = 12, starts = Array.from({ length: WEEKS }, (_, i) => shift(monday(now), (i - WEEKS + 1) * 7));
  const count = (h, start) => DAYS.filter((_, i) => done[h.id]?.[dayOf(shift(start, i))]).length;
  const rows = habits.map(h => ({ h, weeks: starts.map(s => count(h, s)) })), last = WEEKS - 1;
  const totals = el("dl", "totals");
  for (const [name, v] of [["Check marks this week", rows.reduce((a, r) => a + r.weeks[last], 0)], ["Goals met this week", `${rows.filter(r => r.weeks[last] >= r.h.goal).length} of ${rows.length}`], ["Check marks in 12 weeks", rows.reduce((a, r) => a + r.weeks.reduce((x, y) => x + y, 0), 0)]]) {
    const d = el("div"); d.append(el("dt", "", name), el("dd", "", v)); totals.append(d);
  }
  const legend = el("p", "legend"); legend.append(el("i"), "Goal met", el("i", "low"), "Under goal", el("i", "line"), "Your goal");
  const charts = el("div", "habit-charts");
  for (const { h, weeks } of rows) {
    // Judge only weeks since the first check mark, and this week only once its goal is met.
    const first = weeks.findIndex(n => n), judged = first < 0 ? [] : weeks.slice(first).filter((n, i, a) => i < a.length - 1 || n >= h.goal), met = judged.filter(n => n >= h.goal).length;
    const idle = first < 0 ? "No check marks in the last 12 weeks" : judged.length ? `Goal met in ${met} of ${judged.length} week${judged.length === 1 ? "" : "s"}` : "First week in progress";
    const box = el("div"), read = el("p", "", idle), plot = el("div", "habit-plot"), goal = el("span", "goal"), dates = el("div", "habit-dates");
    plot.setAttribute("role", "img"); plot.setAttribute("aria-label", `${h.name}, days done per week. ${idle}. The numbers are in the table below.`);
    weeks.forEach((n, i) => {
      const col = el("div"), bar = el("b", n >= h.goal ? "met" : ""); bar.style.height = (n / 7) * 100 + "%"; col.append(bar);
      col.onpointerenter = col.onclick = () => (read.textContent = `Week of ${short(starts[i])}: ${n} of ${h.goal} day${h.goal === 1 ? "" : "s"}`); plot.append(col);
    });
    plot.onpointerleave = () => (read.textContent = idle);
    goal.style.bottom = (h.goal / 7) * 100 + "%"; plot.append(goal); dates.append(el("span", "", short(starts[0])), el("span", "", "This week"));
    box.append(el("h3", "", h.name), read, plot, dates); charts.append(box);
  }
  const more = el("details", "numbers"), table = el("table"), tr = (tag, cells) => { const r = el("tr"); r.append(...cells.map(x => el(tag, "", x))); return r; };
  table.append(tr("th", ["Week of", ...habits.map(h => h.name)]), ...starts.map((s, i) => tr("td", [short(s), ...rows.map(r => r.weeks[i])])).reverse());
  const scroll = el("div"); scroll.style.overflowX = "auto"; scroll.append(table); more.append(el("summary", "", "See the numbers"), scroll); more.open = !!root.querySelector(".numbers[open]");
  root.replaceChildren(el("h2", "", "Your habit stats"), totals, legend, charts, more);
}
function draw() {
  const { habits, done } = load(), now = new Date(), today = dayOf(now), start = shift(monday(now), -7 * back), days = DAYS.map((_, i) => shift(start, i));
  $("#week").textContent = back === 0 ? "This week" : back === 1 ? "Last week" : `${short(days[0])} to ${short(days[6])}`;
  $("#later").disabled = back === 0; $("#empty").hidden = !!habits.length;
  const focused = document.activeElement?.dataset?.cell;
  $("#habits").replaceChildren(...habits.map(h => {
    const ticks = done[h.id] || {}, n = days.filter(d => ticks[dayOf(d)]).length, li = el("li"), head = el("div", "habit-head"), row = el("div", "days"), gone = el("button", "gone", "Remove");
    gone.type = "button"; gone.setAttribute("aria-label", `Remove ${h.name}`);
    gone.onclick = async () => { if (await ask(`Remove ${h.name} and all its check marks? This can’t be undone.`, { yes: "Remove" })) edit(d => { d.habits = d.habits.filter(x => x.id !== h.id); delete d.done[h.id]; }); };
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
  drawStats(habits, done);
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
