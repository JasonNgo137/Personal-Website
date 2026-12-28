import c from "../content.js";
document.querySelectorAll("[data-name]").forEach(n => (n.textContent = c.name));
const esc = s => s.replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
const inline = s => esc(s).split(/(`[^`]+`)/).map(x => x[0] === "`" && x.length > 2 ? `<code>${x.slice(1, -1)}</code>` : x
  .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\.?\/|#)[^)\s]*)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>")).join("");
function markdown(src) {
  return src.replace(/\r/g, "").split(/(```[\s\S]*?```)/).map(part => {
    if (part.startsWith("```")) return `<pre><code>${esc(part.replace(/^```.*\n?|\n?```$/g, ""))}</code></pre>`;
    return part.replace(/^#{1,3} .+$/gm, "\n$&\n").split(/\n{2,}/).map(b => {
      b = b.trim(); if (!b) return "";
      const h = b.match(/^(#{1,3}) (.+)$/); if (h) { const n = Math.max(2, h[1].length); return `<h${n}>${inline(h[2])}</h${n}>`; }
      const lines = b.split("\n"), list = (re, tag) => lines.every(l => re.test(l)) && `<${tag}>${lines.map(l => `<li>${inline(l.replace(re, ""))}</li>`).join("")}</${tag}>`;
      return list(/^[-*] /, "ul") || list(/^\d+\. /, "ol") || (b[0] === ">" ? `<blockquote>${inline(b.replace(/^> ?/gm, ""))}</blockquote>` : `<p>${inline(b)}</p>`);
    }).join("");
  }).join("");
}
const root = document.querySelector("#post"), post = c.posts.find(p => p.slug === new URLSearchParams(location.search).get("p"));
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
