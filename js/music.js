// Background music, separate from the timer. Shuffled, so nothing repeats until every song has played.
// To add a song: put an MP3 you're allowed to share in the music folder, then add a line with its file name (without .mp3), title and composer.
const SONGS = {
  "eroica-1": ["Symphony No. 3 “Eroica”, 1st movement", "Beethoven"],
  "eroica-3": ["Symphony No. 3 “Eroica”, 3rd movement", "Beethoven"],
  "eroica-4": ["Symphony No. 3 “Eroica”, finale", "Beethoven"],
  "egmont": ["Egmont Overture", "Beethoven"],
  "coriolan": ["Coriolan Overture", "Beethoven"],
  "brahms-1-4": ["Symphony No. 1, finale", "Brahms"],
  "brahms-3-3": ["Symphony No. 3, 3rd movement", "Brahms"],
  "brahms-4-3": ["Symphony No. 4, 3rd movement", "Brahms"],
  "mozart-40-1": ["Symphony No. 40, 1st movement", "Mozart"],
  "mozart-40-3": ["Symphony No. 40, 3rd movement", "Mozart"],
  "mozart-40-4": ["Symphony No. 40, finale", "Mozart"],
  "italian-4": ["Symphony No. 4 “Italian”, finale", "Mendelssohn"],
  "pathetique-3": ["Symphony No. 6 “Pathétique”, 3rd movement", "Tchaikovsky"],
  "new-world-1": ["Symphony No. 9 “New World”, 1st movement", "Dvořák"],
  "dvorak-8-3": ["Symphony No. 8, 3rd movement", "Dvořák"],
};
const QUEUE = "focus.queue", OFF = "focus.music-off", VOLUME = "focus.volume";
function shuffled(last) {
  const a = Object.keys(SONGS);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.length > 1 && a[0] === last) a.push(a.shift()); // never the same song twice in a row
  return a;
}
export function createMusic(root) {
  const $ = s => root.querySelector(s), on = $("#music-on"), player = $("#player"), audio = $("audio"), title = $("#song"), next = $("#next-song");
  let song, failed = 0;
  function load(play) {
    let queue = []; try { queue = JSON.parse(localStorage.getItem(QUEUE)) || []; } catch {}
    queue = queue.filter(s => SONGS[s]); if (!queue.length) queue = shuffled(song);
    song = queue.shift(); localStorage.setItem(QUEUE, JSON.stringify(queue));
    title.textContent = `${SONGS[song][0]}, ${SONGS[song][1]}`; audio.src = `music/${song}.mp3`;
    if (play) audio.play().catch(() => {}); // the browser may want a press of play first
  }
  const volume = parseFloat(localStorage.getItem(VOLUME)); audio.volume = volume >= 0 && volume <= 1 ? volume : .5;
  audio.onvolumechange = () => localStorage.setItem(VOLUME, audio.volume);
  audio.onplaying = () => (failed = 0);
  audio.onended = () => load(true);
  audio.onerror = () => { if (!audio.getAttribute("src")) return; if (++failed < 3) load(true); else title.textContent = "The music couldn’t load. Check your internet, then press Next song."; };
  next.onclick = () => { failed = 0; load(true); };
  const show = () => { next.hidden = player.hidden = !on.checked; if (!on.checked) audio.pause(); else if (!song) load(false); };
  on.checked = !localStorage.getItem(OFF);
  on.onchange = () => { on.checked ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, "1"); show(); };
  show();
}
