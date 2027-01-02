// Time by subject and pomodoros per week. Used on the Flight log and the focus page.
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
export const dayOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const countFor = (data, t) => (t.before || 0) + data.sessions.filter(s => s.task === t.id).length;
const WEEKS = 12, RANGES = { week: "This week", month: "This month", all: "All time" };
const plural = n => `${n.toLocaleString()} pomodoro${n === 1 ? "" : "s"}`;
const hours = m => `${(m / 60).toLocaleString("en", { maximumFractionDigits: 1 })} h`;
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const monday = d => shift(d, -((d.getDay() + 6) % 7));
const short = d => d.toLocaleDateString("en", { month: "short", day: "numeric" });
let range = "all", picked = null; // kept between redraws
export function renderStats(root, data) {
  const now = new Date(), thisWeek = monday(now), sessions = data.sessions, known = new Set(data.tasks.map(t => t.id));
  const before = data.tasks.reduce((a, t) => a + (t.before || 0), 0), sum = list => list.reduce((a, s) => a + s.minutes, 0);
  const perWeek = {};
  for (const s of sessions) { const k = dayOf(monday(new Date(s.day + "T12:00"))); (perWeek[k] ??= []).push(s); }
  const inWeek = k => perWeek[k] || [], best = Math.max(0, ...Object.values(perWeek).map(w => w.length));

  const totals = el("dl", "totals");
  for (const [name, v] of [["This week", inWeek(dayOf(thisWeek)).length], ["Biggest week", best], ["Total pomodoros", before + sessions.length], ["Total hours", Math.round((sum(sessions) + before * 25) / 60)]]) {
    const d = el("div"); d.append(el("dt", "", name), el("dd", "", v.toLocaleString())); totals.append(d);
  }

  // Time by subject
  const from = range === "week" ? dayOf(thisWeek) : range === "month" ? dayOf(now).slice(0, 8) + "01" : "";
  const recent = sessions.filter(s => s.day >= from);
  const subjects = [...data.tasks, { id: null, name: "Other" }].map(t => {
    const mine = recent.filter(s => (t.id === null ? !known.has(s.task) : s.task === t.id)), old = range === "all" ? t.before || 0 : 0;
    return { id: t.id, name: t.name, n: mine.length + old, minutes: sum(mine) + old * 25, gone: t.gone || t.id === null };
  }).filter(t => t.n || !t.gone).sort((a, b) => b.minutes - a.minutes);
  const all = subjects.reduce((a, t) => a + t.minutes, 0), top = subjects[0]?.minutes || 1;
  if (!subjects.some(t => t.id === picked)) picked = null;
  const head = el("div", "chart-head"), tabs = el("div", "ranges"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Time range");
  for (const r in RANGES) { const b = el("button", "", RANGES[r]); b.type = "button"; b.dataset.range = r; b.setAttribute("aria-pressed", r === range); b.onclick = () => { range = r; redraw(`[data-range=${r}]`); }; tabs.append(b); }
  head.append(el("h2", "", "Time by subject"), tabs);
  const list = el("ul", "subjects");
  subjects.forEach((t, i) => {
    const li = el("li"), b = el("button"), bar = el("span", "bar"), fill = el("b"); b.type = "button"; b.dataset.subject = i;
    fill.style.width = (t.minutes / top) * 100 + "%"; bar.append(fill);
    b.append(el("span", "name", t.name), el("span", "count", `${hours(t.minutes)}, ${plural(t.n)}`), el("span", "share", `${all ? Math.round((t.minutes / all) * 100) : 0}%`), bar);
    b.setAttribute("aria-pressed", t.id !== null && t.id === picked);
    if (t.id === null) b.disabled = true; else b.onclick = () => { picked = picked === t.id ? null : t.id; redraw(`[data-subject="${i}"]`); };
    li.append(b); list.append(li);
  });

  // Pomodoros per week, oldest first
  const weeks = Array.from({ length: WEEKS }, (_, i) => { const start = shift(thisWeek, (i - WEEKS + 1) * 7), w = inWeek(dayOf(start)); return { start, n: w.length, minutes: sum(w), mine: w.filter(s => s.task === picked).length }; });
  const subject = data.tasks.find(t => t.id === picked && picked !== null), most = Math.max(...weeks.map(w => w.n)), step = [1, 2, 5, 10, 20, 50, 100].find(x => most / x <= 4) || 200, max = Math.max(step * 2, Math.ceil(most / step) * step);
  const label = w => `Week of ${short(w.start)}: ${plural(w.n)}, ${hours(w.minutes)}${subject ? `. ${subject.name}: ${w.mine}` : ""}`;
  const legend = el("p", "legend");
  if (subject) legend.append(el("i", "mine"), subject.name, el("i", "rest"), "Everything else"); else legend.textContent = "Pick a subject above to see which weeks you worked on it.";
  const idle = most ? `${plural(weeks.reduce((a, w) => a + w.n, 0))} in the last ${WEEKS} weeks` : "No dated pomodoros yet. The first bar appears after the next one is logged.";
  const plot = el("div", "plot"), read = el("p", "readout", idle); plot.setAttribute("role", "img"); plot.setAttribute("aria-label", `Bar chart of pomodoros per week. ${idle}. The numbers are in the table below.`);
  for (let v = 0; v <= max; v += step) { const g = el("span", "tick", v); g.style.bottom = (v / max) * 100 + "%"; plot.append(g); }
  const cols = el("div", "cols"), dates = el("div", "dates-row");
  weeks.forEach((w, i) => {
    const c = el("div", "col"), stack = el("div", "stack"); stack.style.height = (w.n / max) * 100 + "%";
    if (w.n && w.n === most) c.append(el("span", "peak", w.n));
    if (w.n - w.mine) { const r = el("b", subject ? "rest" : "mine"); r.style.flexGrow = w.n - w.mine; stack.append(r); }
    if (w.mine) { const m = el("b", "mine"); m.style.flexGrow = w.mine; stack.append(m); }
    c.append(stack); c.onpointerenter = c.onclick = () => (read.textContent = label(w)); cols.append(c);
    dates.append(el("span", "", (WEEKS - 1 - i) % 2 ? "" : short(w.start)));
  });
  cols.onpointerleave = () => (read.textContent = idle); plot.append(cols);
  const more = el("details", "numbers"), table = el("table"), tr = (tag, cells) => { const r = el("tr"); r.append(...cells.map(x => el(tag, "", x))); return r; };
  more.append(el("summary", "", "See the numbers")); table.append(tr("th", ["Week of", "Pomodoros", "Hours", ...(subject ? [subject.name] : [])]), ...[...weeks].reverse().map(w => tr("td", [short(w.start), w.n, hours(w.minutes), ...(subject ? [w.mine] : [])]))); more.append(table); more.open = !!root.querySelector(".numbers[open]");

  function redraw(focus) { renderStats(root, data); root.querySelector(focus)?.focus(); }
  root.replaceChildren(totals, head, list, el("h2", "", "Pomodoros per week"), legend, plot, dates, read, more);
  if (before) root.append(el("p", "note", `${plural(before)} came from before this page existed. They count toward All time at 25 minutes each, but have no dates, so they aren’t in the weekly chart.`));
}
