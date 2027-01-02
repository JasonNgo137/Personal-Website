import c from "../content.js";
import { posts } from "./post-list.js";
import { markdown } from "./markdown.js";
document.querySelectorAll("[data-name]").forEach(n => (n.textContent = c.name));
const root = document.querySelector("#post"), post = posts.find(p => p.slug === new URLSearchParams(location.search).get("p"));
const h1 = document.createElement("h1"); root.append(h1);
try {
  if (!post) throw 0;
  const r = await fetch(`posts/${post.slug}.md`, { cache: "no-cache" }); if (!r.ok) throw 0;
  document.title = h1.textContent = post.title;
  const time = document.createElement("time"); time.dateTime = post.date;
  time.textContent = new Date(post.date + "T12:00").toLocaleDateString("en", { dateStyle: "long" });
  const body = document.createElement("div"); body.innerHTML = markdown(await r.text());
  root.append(time, body);
} catch { document.title = h1.textContent = "Post not found"; }
