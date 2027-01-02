import c from "../content.js";
import { posts, postItem, showPosts } from "./post-list.js";
const $ = s => document.querySelector(s);
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text ?? "" }, props);
document.title = c.name;
$("#full-name").textContent = c.fullName;
document.querySelectorAll("[data-name]").forEach(n => (n.textContent = c.name));
$("#bio").append(...c.bio.map(t => el("p", t)));
$("#hobbies").append(...c.hobbies.map(x => {
  const li = el("li"); li.append(el("strong", x.name), el("span", x.note)); return li;
}));
$("#links").append(...c.links.filter(l => l.url).map(l => el("a", l.label, { href: l.url })));
showPosts($("#posts"), posts.slice(0, 3).map(p => postItem({ ...p, summary: "" }))); $(".all-posts").hidden = !posts.length; // titles only; blog.html has the rest
const picks = names => { const p = el("p", "", { className: "uses" }); p.append(...names.map(n => el("span", n))); return p; };
const tagged = []; // everything a skill can highlight
$("#jobs").append(...c.experience.map(x => {
  const li = el("li", "", { className: x.size ?? "small" }), ul = el("ul"); ul.append(...x.details.map(d => el("li", d)));
  li.append(el("p", x.dates, { className: "dates" }), el("h3", x.title), el("p", x.place, { className: "place" }), ul, picks(x.skills));
  tagged.push({ node: li, skills: x.skills, type: "role" }); return li;
}));
$("#project-list").append(...c.projects.map(x => {
  const li = el("li"); li.append(el("h3", x.name), el("p", x.summary), picks(x.skills));
  if (x.url) li.append(el("a", "Open project", { href: x.url }));
  tagged.push({ node: li, skills: x.skills, type: "project" }); return li;
}));
// Pick a skill to see where it was used; pick it again to clear.
let picked = null;
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function pick(name) {
  picked = picked === name ? null : name;
  document.querySelectorAll("#skills button").forEach(b => b.setAttribute("aria-pressed", b.textContent === picked));
  for (const t of tagged) {
    t.node.classList.toggle("dim", !!picked && !t.skills.includes(picked));
    t.node.querySelectorAll(".uses span").forEach(s => s.classList.toggle("on", s.textContent === picked));
  }
  const n = type => tagged.filter(t => t.type === type && t.skills.includes(picked)).length;
  $("#skill-status").textContent = picked ? `${picked}: ${count(n("role"), "role")}, ${count(n("project"), "project")}` : "Pick a skill to see where I’ve used it.";
}
$("#skills").append(...Object.entries(c.skills).map(([group, names]) => {
  const d = el("div"), row = el("div", "", { className: "row" });
  row.append(...names.map(n => { const b = el("button", n, { onclick: () => pick(n) }); b.setAttribute("aria-pressed", "false"); return b; }));
  d.append(el("h3", group), row); return d;
}));
pick(null);

// Certifications: each box opens its picture.
const view = $("#cert-view"), certImage = $("#cert-image");
certImage.onerror = () => { certImage.hidden = true; $("#cert-missing").hidden = false; };
function openCert(x) {
  $("#cert-name").textContent = x.name;
  $("#cert-meta").textContent = [x.issuer, x.date].filter(Boolean).join(", ");
  certImage.hidden = false; $("#cert-missing").hidden = true;
  certImage.alt = `${x.name} certificate`; certImage.src = x.image;
  $("#cert-link").hidden = !x.url; if (x.url) $("#cert-link").href = x.url;
  view.showModal();
}
$("#cert-close").onclick = () => view.close();
view.onclick = e => { if (e.target === view) view.close(); }; // click outside the picture
const certs = c.certifications ?? [];
$("#certs").hidden = !certs.length;
$("#cert-list").append(...certs.map(x => {
  const li = el("li"), b = el("button", "", { onclick: () => openCert(x) });
  b.append(el("strong", x.name), el("span", [x.issuer, x.date].filter(Boolean).join(", ")));
  li.append(b); return li;
}));

// Top bar: mark the section being read.
const links = [...document.querySelectorAll(".nav nav a[href^='#']")], sections = links.map(a => $(a.hash));
function mark() {
  const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let now = -1; sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) now = i; }); if (end) now = links.length - 1;
  links.forEach((a, i) => {
    if (i === now) { if (!a.hasAttribute("aria-current")) { a.setAttribute("aria-current", "true"); const n = a.parentElement; n.scrollTo({ left: a.offsetLeft - n.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2 }); } }
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", mark, { passive: true }); addEventListener("resize", mark); mark();

// The button fires the ship.
$("#fire").onclick = () => $("#ship").fire();

// The "#1 fan" mark returns to the top, then fires once the ship is in view.
$("#fan").onclick = () => {
  const until = performance.now() + 2500;
  (function wait() {
    if (scrollY < 80) $("#ship").fire("full");
    else if (performance.now() < until) requestAnimationFrame(wait);
  })();
};

// Clicking the round photo opens the full one. It only downloads when someone asks for it.
const photoView = $("#photo-view");
$("#photo").onclick = () => { photoView.querySelector("img").src = "jason-full.jpg"; photoView.showModal(); };
photoView.onclick = () => photoView.close();
