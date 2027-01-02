import { key, signIn, forget } from "./github.js";
// Shows the login form until there is a key, then calls start().
export function requireLogin(start) {
  const root = document.querySelector("#login"), app = document.querySelector("#app"), out = document.querySelector("#logout");
  const open = () => { root.hidden = true; app.hidden = out.hidden = false; start(); };
  out.onclick = () => { forget(); location.reload(); };
  if (key()) return open();
  root.innerHTML = `<form class="login"><h1>Log in</h1><p>This part is just for Jason. Logging in uses a GitHub key, so nobody else can post or log pomodoros.</p>
    <label>GitHub key <input type="password" id="key" required autocomplete="current-password" spellcheck="false"></label>
    <label class="check"><input type="checkbox" id="remember"> Stay logged in on this device</label>
    <button class="fire">Log in</button><p role="status"></p>
    <details><summary>How to get a key</summary><ol><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub’s new key page</a> and give it a name.</li><li>Under Repository access, choose Only select repositories, then Personal-Website.</li><li>Under Permissions, add Contents and set it to Read and write.</li><li>Generate it, copy it, and paste it here. Keep it secret, like a password.</li></ol></details></form>`;
  const form = root.querySelector("form"), status = root.querySelector("[role=status]"), button = form.querySelector("button");
  form.onsubmit = async e => {
    e.preventDefault(); button.disabled = true; status.textContent = "Checking with GitHub…";
    try { await signIn(form.querySelector("#key").value.trim(), form.querySelector("#remember").checked); form.reset(); open(); }
    catch (err) { status.textContent = err.status === 401 ? "GitHub didn’t accept that key. Check that you copied all of it." : err.status || err.message.startsWith("That key") ? err.message : "Couldn’t reach GitHub. Check your connection and try again."; }
    button.disabled = false;
  };
}
