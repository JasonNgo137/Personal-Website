// The activity graph, totals and class list. Used on the public page and the focus page.
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
export const dayOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const back = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12);
const plural = n => `${n.toLocaleString()} pomodoro${n === 1 ? "" : "s"}`;
export const countFor = (data, t) => (t.before || 0) + data.sessions.filter(s => s.task === t.id).length;
export function renderStats(root, data) {
  const today = new Date(), per = {};
  for (const s of data.sessions) per[s.day] = (per[s.day] || 0) + 1;
  const on = n => per[dayOf(back(today, n))] || 0;
  let streak = 0, i = on(0) ? 0 : 1; while (on(i++)) streak++;
  const week = [0, 1, 2, 3, 4, 5, 6].reduce((a, n) => a + on(n), 0);
  const before = data.tasks.reduce((a, t) => a + (t.before || 0), 0);
  const hours = Math.round((data.sessions.reduce((a, s) => a + s.minutes, 0) + before * 25) / 60);
  const totals = el("dl", "totals");
  for (const [name, v] of [["Today", on(0)], ["Last 7 days", week], ["Day streak", streak], ["All time", before + data.sessions.length], ["Hours focused", hours]]) {
    const d = el("div"); d.append(el("dt", "", name), el("dd", "", v.toLocaleString())); totals.append(d);
  }
  const first = back(today, 52 * 7 + today.getDay()), grid = el("div", "grid"), months = el("div", "months"), read = el("p", "readout");
  let year = 0, last = -1, lastCol = -9;
  for (let n = 52 * 7 + today.getDay(); n >= 0; n--) {
    const d = back(today, n), c = per[dayOf(d)] || 0, col = Math.floor((52 * 7 + today.getDay() - n) / 7), cell = el("i");
    year += c; cell.dataset.level = c === 0 ? 0 : c < 3 ? 1 : c < 5 ? 2 : c < 8 ? 3 : 4;
    cell.title = `${c ? plural(c) : "No pomodoros"} on ${d.toLocaleDateString("en", { dateStyle: "medium" })}`;
    if (d.getDay() === 0 && d.getMonth() !== last) {
      if (col - lastCol < 3) months.lastChild?.remove();
      { const m = el("span", "", d.toLocaleDateString("en", { month: "short" })); m.style.gridColumn = col + 1; months.append(m); lastCol = col; }
      last = d.getMonth();
    }
    grid.append(cell);
  }
  const summary = `${plural(year)} logged in the last year`;
  read.textContent = summary;
  grid.setAttribute("role", "img"); grid.setAttribute("aria-label", `${summary}, as a calendar`);
  grid.onpointerover = grid.onclick = e => { if (e.target.title) read.textContent = e.target.title; };
  grid.onpointerleave = () => (read.textContent = summary);
  const key = el("div", "key"); key.append("Less"); for (let l = 0; l < 5; l++) { const k = el("i"); k.dataset.level = l; key.append(k); } key.append("More");
  const scroll = el("div", "scroll"), foot = el("div", "graph-foot"); scroll.tabIndex = 0; scroll.setAttribute("role", "region"); scroll.setAttribute("aria-label", "Activity calendar"); scroll.append(months, grid); foot.append(read, key);
  const list = el("ul", "by-class");
  for (const t of data.tasks.filter(t => !t.gone)) {
    const n = countFor(data, t), li = el("li"), bar = el("span", "bar"), fill = el("b");
    fill.style.width = Math.min(100, (n / t.goal) * 100) + "%"; bar.append(fill);
    li.append(el("span", "", t.name), el("span", "count", `${n} of ${t.goal}`), bar); list.append(li);
  }
  root.replaceChildren(totals, scroll, foot, el("h2", "", "By class"), list);
  if (before) root.append(el("p", "note", `${before} of these came from before this page existed, so they have no dates and aren’t on the calendar. Their hours assume 25 minutes each.`));
  scroll.scrollLeft = scroll.scrollWidth;
}
