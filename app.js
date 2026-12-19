// Arsip One Piece — interaksi setoran Usopp: kartu bisa diklik, detail, alarm, penanda dibaca.
const listEl = document.querySelector("#chapters");
const titleEl = document.querySelector("#title");
const metaEl = document.querySelector("#meta");
const detailEl = document.querySelector("#detail");
const officialEl = document.querySelector("#official");
const markBtn = document.querySelector("#mark-read");
let current = null;

const readSet = () => new Set(JSON.parse(localStorage.getItem("op-arsip-read") || "[]"));
const saveRead = (s) => localStorage.setItem("op-arsip-read", JSON.stringify([...s]));

function showDetail(c) {
  current = c;
  titleEl.textContent = `Chapter ${c.number}: ${c.title}`;
  metaEl.textContent = `Rilis digital ${c.release_date} · status ${c.status}` +
    (c.verified ? " · terverifikasi" : " · BELUM TERVERIFIKASI");
  detailEl.textContent = c.summary;
  officialEl.href = c.url;
  document.querySelector("#detail-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function load() {
  try {
    const res = await fetch("data.json");
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    const read = readSet();
    data.chapters.forEach((c) => {
      const li = document.createElement("li");
      const card = document.createElement("button");
      card.className = "chapter-card" + (read.has(c.number) ? " read" : "");
      card.innerHTML = `<span class="num">Chapter ${c.number}</span><br>${c.title}` +
        `<span class="date">${c.release_date}</span>`;
      card.onclick = () => showDetail(c);
      li.append(card);
      listEl.append(li);
    });
    if (data.chapters.length) showDetail(data.chapters[data.chapters.length - 1]);
  } catch (e) {
    document.querySelector("#load-error").hidden = false;
  }
}

markBtn.onclick = () => {
  if (!current) return;
  const read = readSet();
  read.has(current.number) ? read.delete(current.number) : read.add(current.number);
  saveRead(read);
  location.reload();
};

// Alarm Chapter 1202 — 20 Des 2026 15:00 UTC (00:00 JST 21 Des). Tab harus terbuka.
const alarm = document.querySelector("#alarm");
alarm.onclick = async () => {
  if (!("Notification" in window)) { alarm.textContent = "Notifikasi tidak didukung browser ini"; return; }
  if (Notification.permission === "default") await Notification.requestPermission();
  const delay = new Date("2026-12-20T15:00:00Z") - Date.now();
  if (Notification.permission === "granted" && delay > 0) {
    setTimeout(() => new Notification("Arsip One Piece", { body: "Chapter 1202 — waktunya cek rilis!" }), delay);
    alarm.textContent = "Alarm aktif (tab jangan ditutup)";
  } else if (delay <= 0) {
    alarm.textContent = "Chapter 1202 sudah waktunya — cek MANGA Plus";
  } else {
    alarm.textContent = "Izin notifikasi ditolak";
  }
};

load();
