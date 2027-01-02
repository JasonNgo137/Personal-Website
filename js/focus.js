import { requireLogin } from "./login.js";
import { current, change, sync, waiting } from "./log.js";
import { renderStats, countFor, dayOf } from "./stats.js";
import { createEyes } from "./eyes.js";
const $ = s => document.querySelector(s);
const NAMES = { focus: "Pomodoro", short: "Short break", long: "Long break" };
const read = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k)) }; } catch { return d; } };
const len = read("focus.lengths", { focus: 25, short: 5, long: 15 });
// end is a clock time while running, so closing the tab or sleeping the laptop doesn't stop the timer.
let t = read("focus.timer", { mode: "focus", end: 0, left: len.focus * 6e4, total: len.focus * 6e4, task: null, rounds: 0 });
let eyes, audio, cheer = 0;
const keep = () => localStorage.setItem("focus.timer", JSON.stringify(t));
const classes = () => current().tasks.filter(x => !x.gone);
function setMode(mode) { t.mode = mode; t.end = 0; t.left = t.total = len[mode] * 6e4; keep(); draw(); }
function chime() {
  if (!audio) return;
  [523, 659, 784].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(.16, at); g.gain.exponentialRampToValueAtTime(.001, at + .7); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + .7); });
}
function finish() {
  const end = new Date(t.end), fresh = Date.now() - t.end < 5000;
  if (t.mode === "focus") {
    // The id comes from the end time, so two open tabs can't count the same pomodoro twice.
    change({ session: { id: `p${t.end}`, at: end.toISOString(), day: dayOf(end), task: t.task, minutes: Math.round(t.total / 6e4) } });
    t.rounds++; setMode(t.rounds % 4 ? "short" : "long"); save();
  } else setMode("focus");
  if (fresh) { cheer = Date.now() + 6000; chime(); }
}
function draw() {
  if (t.end && Date.now() >= t.end) return finish();
  const left = t.end ? t.end - Date.now() : t.left, s = Math.ceil(left / 1000), text = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  $("#clock").textContent = text; document.title = t.end ? `${text} ${NAMES[t.mode]}` : "Focus | Jason Ngo";
  const label = t.end ? "Pause" : t.left < t.total ? "Resume" : "Start"; if ($("#start").textContent !== label) $("#start").textContent = label;
  document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === t.mode));
  const task = classes().find(x => x.id === t.task), now = t.mode === "focus" ? (task ? `Working on ${task.name}` : "Add a class to start counting") : "Take a break. You earned it.";
  if ($("#now").textContent !== now) $("#now").textContent = now;
  $("#start").disabled = t.mode === "focus" && !task;
  eyes.set(Date.now() < cheer ? "done" : !t.end ? "standby" : t.mode === "focus" ? "focus" : "rest", t.end ? 1 - left / t.total : 0);
}
function drawData() {
  const data = current(), list = classes();
  if (!list.some(x => x.id === t.task)) { t.task = list[0]?.id ?? null; keep(); }
  $("#tasks").replaceChildren(...list.map(x => {
    const li = document.createElement("li"), pick = document.createElement("button"), name = document.createElement("span"), n = document.createElement("span"), gone = document.createElement("button");
    pick.type = gone.type = "button"; pick.className = "pick"; gone.className = "gone"; pick.setAttribute("aria-pressed", x.id === t.task);
    name.textContent = x.name; n.textContent = `${countFor(data, x)} / ${x.goal}`; gone.textContent = "Remove"; gone.setAttribute("aria-label", `Remove ${x.name}`);
    pick.append(name, n); pick.onclick = () => { t.task = x.id; keep(); drawData(); };
    gone.onclick = () => { if (confirm(`Remove ${x.name} from your list? Its pomodoros stay on the calendar.`)) { change({ task: { id: x.id, gone: true } }); save(); } };
    li.append(pick, gone); return li;
  }));
  renderStats($("#stats"), data); draw();
}
async function save() {
  drawData(); $("#retry").hidden = true; $("#sync").textContent = waiting() ? "Saving…" : "";
  try { const had = waiting(); await sync(); $("#sync").textContent = had ? "Saved." : ""; }
  catch (e) { $("#sync").textContent = `${e.status ? e.message : "Couldn’t reach GitHub."} ${waiting() ? "Nothing is lost: it’s kept in this browser." : "Showing the last copy."}`; $("#retry").hidden = false; }
  drawData();
}
requireLogin(() => {
  eyes = createEyes($("#eyes"));
  $("#start").onclick = () => {
    audio ??= new AudioContext(); audio.resume(); cheer = 0;
    if (t.end) { t.left = Math.max(0, t.end - Date.now()); t.end = 0; } else t.end = Date.now() + t.left;
    keep(); draw();
  };
  $("#reset").onclick = () => setMode(t.mode);
  document.querySelectorAll("[data-mode]").forEach(b => (b.onclick = () => {
    if (b.dataset.mode === t.mode) return;
    if (t.end && t.mode === "focus" && !confirm("Stop this pomodoro? It won’t be counted.")) return;
    setMode(b.dataset.mode);
  }));
  for (const m in len) { const i = $(`#len-${m}`); i.value = len[m]; i.onchange = () => { if (!i.checkValidity() || !i.value) return (i.value = len[m]); len[m] = Math.round(i.value); localStorage.setItem("focus.lengths", JSON.stringify(len)); if (m === t.mode && !t.end && t.left === t.total) setMode(m); }; }
  $("#add-task").onsubmit = e => {
    e.preventDefault(); const name = $("#task-name").value.trim(); if (!name) return;
    change({ task: { id: crypto.randomUUID().slice(0, 8), name, goal: Number($("#task-goal").value) } }); e.target.reset(); save();
  };
  $("#retry").onclick = save; addEventListener("online", save);
  addEventListener("storage", e => { if (e.key === "focus.timer" && e.newValue) { t = JSON.parse(e.newValue); drawData(); } });
  save(); setInterval(draw, 250);
});
