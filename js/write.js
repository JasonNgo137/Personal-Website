import { requireLogin } from "./login.js";
import { readFile, saveFile } from "./github.js";
import { mergePosts } from "./post-list.js";
import { markdown } from "./markdown.js";
import { dayOf } from "./stats.js";
const $ = s => document.querySelector(s), FIELDS = ["title", "date", "summary", "body"], INDEX = "posts/index.json";
let posts = [], slug = "", sha, turn = 0;
const say = s => ($("#status").textContent = s);
const draftKey = () => `draft.${slug || "new"}`;
const fill = d => { FIELDS.forEach(f => ($(`#${f}`).value = d[f] ?? "")); preview(); };
function preview() {
  $("#preview").innerHTML = markdown($("#body").value);
  const h = document.createElement("h1"); h.textContent = $("#title").value || "Untitled"; $("#preview").prepend(h);
}
async function index() { const f = await readFile(INDEX); return { list: f ? JSON.parse(f.text) : [], sha: f?.sha }; }
function options() {
  $("#pick").replaceChildren(new Option("New post", ""), ...posts.map(p => new Option(p.title, p.slug))); $("#pick").value = slug;
}
async function open(next) {
  const mine = ++turn; slug = next; sha = undefined; $("#publish").disabled = true; say(slug ? "Opening…" : "");
  try {
    let post = { date: dayOf(new Date()) };
    if (slug) { const f = await readFile(`posts/${slug}.md`); if (mine !== turn) return; if (!f) throw new Error("That post’s file is missing."); sha = f.sha; post = { ...posts.find(p => p.slug === slug), body: f.text }; }
    const draft = JSON.parse(localStorage.getItem(draftKey()) || "null");
    fill(draft || post); say(draft ? "Restored your draft." : ""); $("#publish").disabled = false;
  } catch (e) { if (mine === turn) { fill({}); say(e.status === undefined && e instanceof TypeError ? "Couldn’t reach GitHub." : e.message); } }
}
async function publish(e) {
  e.preventDefault();
  const post = Object.fromEntries(FIELDS.map(f => [f, $(`#${f}`).value.trim()])), isNew = !slug;
  const name = slug || post.title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!name) return say("The title needs at least one letter or number.");
  if (isNew && posts.some(p => p.slug === name)) return say("You already have a post with that title.");
  $("#editor").inert = true; say("Publishing…");
  try {
    const saved = await saveFile(`posts/${name}.md`, post.body + "\n", `${isNew ? "Add" : "Edit"} post: ${post.title}`, sha);
    const old = draftKey(); slug = name; sha = saved.content.sha;
    const i = await index(), entry = { slug: name, title: post.title, date: post.date, summary: post.summary };
    const list = [entry, ...i.list.filter(p => p.slug !== name)];
    await saveFile(INDEX, JSON.stringify(list, null, 2) + "\n", `List post: ${post.title}`, i.sha);
    posts = mergePosts(list); localStorage.removeItem(old); options(); say("Published. It’ll be on your site in a minute or two.");
  } catch (err) {
    say(err.status === 409 || err.status === 422 ? "This post changed on GitHub since you opened it. Copy your text, refresh, and try again." : err.status ? err.message : "Couldn’t reach GitHub. Your draft is safe here, so try again.");
    if (isNew && slug) { localStorage.setItem(draftKey(), JSON.stringify(post)); localStorage.removeItem("draft.new"); posts = mergePosts([{ slug, title: post.title, date: post.date, summary: post.summary }, ...posts]); options(); }
  }
  $("#editor").inert = false;
}
requireLogin(async () => {
  $("#editor").oninput = e => {
    if (e.target.id === "pick") return;
    localStorage.setItem(draftKey(), JSON.stringify(Object.fromEntries(FIELDS.map(f => [f, $(`#${f}`).value])))); say("Draft saved in this browser."); preview();
  };
  $("#pick").onchange = e => open(e.target.value);
  $("#editor").onsubmit = publish;
  try { posts = mergePosts((await index()).list); } catch (e) { posts = mergePosts([]); }
  options(); open("");
});
