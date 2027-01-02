// Navy pixel eyes on a 128 x 64 screen, the size of a common ESP32 display.
// Each mood is just numbers, so the same table can be reused on the real screen later.
// w, h: eye size. r: corner. lid: how closed the top is. slant: focused brow. smile: happy curve from below.
const W = 128, H = 64, COLOR = [12, 30, 60]; // Team Liquid navy, on a white screen
export const MOODS = {
  standby: { w: 34, h: 32, r: 11, lid: 0.34, slant: 0, smile: 0, label: "Blue eyes on standby" },
  focus: { w: 36, h: 34, r: 9, lid: 0.16, slant: 11, smile: 0, label: "Blue eyes, focused" },
  rest: { w: 38, h: 30, r: 14, lid: 0, slant: 0, smile: 1, label: "Blue eyes, smiling on a break" },
  done: { w: 40, h: 46, r: 16, lid: 0, slant: 0, smile: 0, label: "Blue eyes, wide with excitement" },
};
export function createEyes(canvas) {
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(W, H), still = matchMedia("(prefers-reduced-motion:reduce)");
  let mood = "standby", p = { ...MOODS.standby }, progress = 0, look = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, nextBlink = 2000, blinkAt = -1e4, nextLook = 1500, before = 0;
  const dot = (x, y) => { const i = (y * W + x) * 4; img.data[i] = COLOR[0]; img.data[i + 1] = COLOR[1]; img.data[i + 2] = COLOR[2]; img.data[i + 3] = 255; };
  function eye(cx, cy, side, open) {
    const w = p.w, h = Math.max(3, p.h * open), r = Math.min(p.r, h / 2, w / 2);
    for (let y = Math.max(0, Math.floor(cy - h / 2)); y < Math.min(H - 4, cy + h / 2); y++)
      for (let x = Math.max(0, Math.floor(cx - w / 2)); x < Math.min(W, cx + w / 2); x++) {
        const ax = Math.abs(x + .5 - cx) - (w / 2 - r), ay = Math.abs(y + .5 - cy) - (h / 2 - r);
        if (ax > 0 && ay > 0 && ax * ax + ay * ay > r * r) continue;
        const inner = ((x - cx) * -side) / w + .5; // 1 at the nose side
        if (open > .3 && y < cy - h / 2 + p.lid * h + p.slant * inner) continue;
        if (p.smile > .05) { const dx = (x + .5 - cx) / (w * .5), dy = (y + .5 - (cy + h * (1.05 - .55 * p.smile))) / (h * .62); if (dx * dx + dy * dy < 1) continue; }
        dot(x, y);
      }
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (t - before < 33) return; before = t;
    const goal = MOODS[mood], k = still.matches ? 1 : .2;
    for (const n of ["w", "h", "r", "lid", "slant", "smile"]) p[n] += (goal[n] - p[n]) * k;
    let open = 1, bob = 0;
    if (!still.matches) {
      if (t > nextBlink) { blinkAt = t; nextBlink = t + (mood === "focus" ? 5000 : 2200) + Math.random() * 3500; }
      const b = (t - blinkAt) / (mood === "standby" ? 420 : 220); if (b < 1) open = Math.abs(b * 2 - 1);
      if (t > nextLook) { const wide = mood === "focus" ? 3 : 12; aim = Math.random() < .45 ? { x: 0, y: 0 } : { x: (Math.random() * 2 - 1) * wide, y: (Math.random() * 2 - 1) * wide * .4 }; nextLook = t + 1200 + Math.random() * 2600; }
      look.x += (aim.x - look.x) * .18; look.y += (aim.y - look.y) * .18;
      bob = mood === "done" ? -Math.abs(Math.sin(t / 150)) * 6 : Math.sin(t / 900) * 1.2;
    }
    img.data.fill(0);
    for (const side of [-1, 1]) eye(W / 2 + side * 25 + look.x, 31 + look.y + bob, side, open);
    for (let x = 0; x < Math.round(progress * W); x++) { dot(x, 62); dot(x, 63); }
    ctx.putImageData(img, 0, 0);
  }
  requestAnimationFrame(frame);
  return { set(next, done = 0) { progress = done; if (next === mood) return; mood = next; nextLook = 0; canvas.setAttribute("aria-label", MOODS[next].label); } };
}
