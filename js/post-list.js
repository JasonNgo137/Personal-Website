import c from "../content.js";
// Posts come from content.js plus posts/index.json, which the editor in write.html saves to. Newest first.
const saved = await fetch("posts/index.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : [])).catch(() => []);
export const mergePosts = list => [...new Map([...c.posts, ...list].map(p => [p.slug, p])).values()].sort((a, b) => b.date.localeCompare(a.date));
export const posts = mergePosts(saved);
export function postItem(p, heading = "h3") {
  const add = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const li = document.createElement("li"), a = document.createElement("a"), title = add(heading, p.title);
  title.className = "post-title";
  a.href = `post.html?p=${encodeURIComponent(p.slug)}`;
  const time = add("time", new Date(p.date + "T12:00").toLocaleDateString("en", { dateStyle: "long" }));
  time.dateTime = p.date;
  a.append(time, title); if (p.summary) a.append(add("p", p.summary));
  li.append(a); return li;
}
