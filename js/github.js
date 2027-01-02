// Talks to GitHub with a key that only Jason has. The key never leaves this browser except to api.github.com.
const OWNER = "JasonNgo137", REPO = `/repos/${OWNER}/Personal-Website`, KEY = "gh-key";
export const key = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
export function forget() { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); }
async function api(path, method = "GET", body, token = key()) {
  const r = await fetch("https://api.github.com" + path, {
    method, cache: "no-store", body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
  });
  if (r.ok) return r.json();
  const why = { 401: "GitHub didn’t accept your key. It may have expired, so log out and use a new one.", 403: "Your key can’t save to this repo. It needs Contents set to Read and write." }[r.status];
  throw Object.assign(new Error(why || `GitHub had a problem (${r.status}).`), { status: r.status });
}
const orNull = e => { if (e.status === 404) return null; throw e; };
export async function signIn(token, remember) {
  const user = await api("/user", "GET", undefined, token);
  if (user.login !== OWNER) throw new Error(`That key belongs to ${user.login}, not ${OWNER}.`);
  forget(); (remember ? localStorage : sessionStorage).setItem(KEY, token);
}
const encode = s => { let b = ""; for (const x of new TextEncoder().encode(s)) b += String.fromCharCode(x); return btoa(b); };
const decode = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), x => x.charCodeAt(0)));
// Gives { text, sha }, or null when the file doesn't exist.
export async function readFile(path, branch = "main") {
  const f = await api(`${REPO}/contents/${path}?ref=${branch}`).catch(orNull);
  return f && { text: decode(f.content), sha: f.sha };
}
export const saveFile = (path, text, message, sha, branch = "main") => api(`${REPO}/contents/${path}`, "PUT", { message, content: encode(text), sha, branch });
export async function ensureBranch(name) {
  if (await api(`${REPO}/git/ref/heads/${name}`).catch(orNull)) return;
  const main = await api(`${REPO}/git/ref/heads/main`);
  await api(`${REPO}/git/refs`, "POST", { ref: `refs/heads/${name}`, sha: main.object.sha });
}
