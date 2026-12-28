import c from "../content.js";
// Every "Contact me" link, and the address written out for anyone without a mail app.
document.querySelectorAll("[data-contact]").forEach(a => {
  if (!c.email) return a.remove();
  a.href = `mailto:${c.email}`;
  if (a.dataset.contact === "address") a.textContent = c.email;
});
