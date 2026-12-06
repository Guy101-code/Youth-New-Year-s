// Paste your Google Sheet "Publish to web → CSV" link here when hosting the page yourself.
// Columns: time (HH:MM, 24h), title, location, note. Times after midnight (00:15) count as next day.
const SHEET_CSV_URL = "";
const DEMO = [
  ["20:00", "Doors open", "Main entrance", "Bring your ticket QR code"],
  ["20:30", "DJ set begins", "Main stage", "Request songs on the song page"],
  ["21:30", "Dance contest", "Dance floor", "Sign up at the DJ booth"],
  ["22:30", "Trivia on the big screen", "Main hall", "Play from your phone"],
  ["23:15", "Clap-o-meter battle", "Main hall", "Which section is loudest?"],
  ["23:50", "Countdown starts", "Main stage", "Everyone to the main hall!"],
  ["00:00", "🎉 Happy New Year!", "Everywhere", "Confetti time"],
  ["00:20", "Group photo", "Main stage", "Smile!"],
  ["01:00", "Party ends", "Main entrance", "Parents’ pickup point: Gate B"]
];
let rows = DEMO;
const mins = t => {
  const [h, m] = t.split(":").map(Number);
  return (h < 6 ? h + 24 : h) * 60 + m;
};
const fmt = m => {
  m %= 1440;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
};
function nowMin() {
  const d = new Date();
  const m = d.getHours() * 60 + d.getMinutes();
  return d.getHours() < 6 ? m + 1440 : m;
}
function makeBadge(text, className) {
  const badge = document.createElement("span");
  badge.className = className;
  badge.textContent = text;
  return badge;
}
function makeHeroTime(text) {
  const time = document.createElement("span");
  time.className = "hero-time";
  time.textContent = text;
  return time;
}
function render() {
  const n = nowMin();
  const items = rows.map(r => ({ m: mins(r[0]), t: r[1], l: r[2], note: r[3] })).sort((a, b) => a.m - b.m);
  let cur = -1;
  items.forEach((it, i) => { if (it.m <= n) cur = i; });
  const nxt = items[cur + 1];
  const list = document.getElementById("list");
  const fragment = document.createDocumentFragment();

  items.forEach((it, i) => {
    const item = document.createElement("div");
    item.className = "item" + (i === cur ? " now" : i < cur ? " past" : "");

    const time = document.createElement("div");
    time.className = "t";
    time.textContent = fmt(it.m);

    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = it.t;
    if (i === cur) title.append(makeBadge("NOW", "badge"));
    else if (i === cur + 1) title.append(makeBadge("NEXT", "badge next"));

    const description = document.createElement("p");
    description.textContent = it.l + (it.note ? " · " + it.note : "");
    details.append(title, description);
    item.append(time, details);
    fragment.append(item);
  });
  list.replaceChildren(fragment);

  const hl = document.getElementById("hl");
  const hn = document.getElementById("hn");
  const hs = document.getElementById("hs");
  hs.replaceChildren();
  if (cur >= 0) {
    hl.textContent = "Happening now";
    hn.textContent = items[cur].t;
    if (nxt) {
      hs.append("Next: ", makeHeroTime(nxt.t), " in ", makeHeroTime(nxt.m - n), " min");
    } else {
      hs.textContent = "That’s the last one. Thanks for coming!";
    }
  } else if (nxt) {
    hl.textContent = "Starting soon";
    hn.textContent = nxt.t;
    hs.append("Starts in ", makeHeroTime(nxt.m - n), " min");
  }
}
async function load() {
  if (!SHEET_CSV_URL) return;
  try {
    const response = await fetch(SHEET_CSV_URL + (SHEET_CSV_URL.includes("?") ? "&" : "?") + "t=" + Date.now());
    if (!response.ok) throw new Error("Schedule request failed: " + response.status);
    const txt = await response.text();
    const parsed = txt.trim().split(/\r?\n/).slice(1)
      .map(line => line.split(",").map(cell => cell.replace(/^"|"$/g, "").trim()))
      .filter(row => /^\d{1,2}:\d{2}$/.test(row[0]));
    if (parsed.length) {
      rows = parsed;
      document.getElementById("upd").textContent = "· synced " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
  } catch (error) {
    document.getElementById("upd").textContent = "· sync failed";
    console.error("Could not load schedule:", error);
  }
  render();
}
render();
load();
setInterval(load, 30000);
setInterval(render, 15000);
