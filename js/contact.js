import c from "../content.js";
import { key } from "./github.js";
// Only Jason, once logged in, gets a shortcut to the focus page in the top bar.
if (key()) document.querySelector(".nav nav").append(Object.assign(document.createElement("a"), { href: "focus.html", textContent: "Focus" }));
// "Contact me" opens a small box, so it works even when a visitor has no email app set up.
const add = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const triggers = document.querySelectorAll("[data-contact]");
if (!c.email) triggers.forEach(a => a.remove());
else {
  const address = add("p", { className: "address", textContent: c.email });
  const copy = add("button", { type: "button", className: "main", textContent: "Copy email" });
  const status = add("p", { className: "status", role: "status" });
  const close = add("button", { type: "button", className: "close", textContent: "Close" });
  const away = { target: "_blank", rel: "noopener" };
  const options = add("div", { className: "options" }, copy,
    add("a", { ...away, href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(c.email)}`, textContent: "Write in Gmail" }),
    add("a", { href: `mailto:${c.email}`, textContent: "Open email app" }));
  const linkedin = c.links.find(l => l.label === "LinkedIn" && l.url);
  if (linkedin) options.append(add("a", { ...away, href: linkedin.url, textContent: "LinkedIn" }));
  const title = add("h2", { id: "contact-title", textContent: "Contact me" });
  const box = add("dialog", { id: "contact-box" }, add("div", { className: "box" }, add("div", { className: "top" }, title, close), address, options, status));
  box.setAttribute("aria-labelledby", "contact-title");
  document.body.append(box);
  close.onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close(); }; // click outside the box
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(c.email); status.textContent = "Email copied."; }
    catch { getSelection().selectAllChildren(address); status.textContent = "Press Cmd+C or Ctrl+C to copy the selected email."; }
  };
  triggers.forEach(a => {
    a.href = `mailto:${c.email}`;
    if (a.dataset.contact === "address") a.textContent = c.email;
    a.onclick = e => { e.preventDefault(); status.textContent = ""; box.showModal(); };
  });
}
