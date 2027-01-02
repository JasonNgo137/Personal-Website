import { publicData } from "./log.js";
import { renderStats } from "./stats.js";
const root = document.querySelector("#stats");
try { renderStats(root, await publicData()); }
catch { root.textContent = "The activity log couldn’t be loaded. Try refreshing in a minute."; }
