// Arsip One Piece UI/UX v3 — interaksi setoran Usopp, di-upgrade Zoro:
// View Transitions, tilt 3D, canvas ombak, cari/sortir, keyboard, tema, progress.
const $ = (s) => document.querySelector(s);
const listEl = $("#chapters"), titleEl = $("#title"), metaEl = $("#meta"),
  detailEl = $("#detail"), officialEl = $("#official"), markBtn = $("#mark-read"),
  searchEl = $("#search"), sortBtn = $("#sort"), emptyEl = $("#empty");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let chapters = [], current = null, newestFirst = true;

const readSet = () => new Set(JSON.parse(localStorage.getItem("op-arsip-read") || "[]"));
const saveRead = (s) => localStorage.setItem("op-arsip-read", JSON.stringify([...s]));
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("id-ID",
  { day: "numeric", month: "short", year: "numeric" });

function updateProgress() {
  const read = readSet(), done = chapters.filter((c) => read.has(c.number)).length;
  $("#read-count").textContent = `${done}/${chapters.length} dibaca`;
  $("#read-fill").style.width = chapters.length ? (done / chapters.length * 100) + "%" : "0";
}


// Thumbnail ilustrasi generatif ORISINAL per chapter (motif laut generik, tanpa aset resmi)
function thumb(c) {
  const hue = (c.number * 47) % 360, motif = c.number % 4;
  const shapes = [
    `<path d="M0 92 Q40 74 80 92 T160 92 T240 92 T320 92 V160 H0Z" fill="hsla(${hue},70%,32%,.85)"/><path d="M0 108 Q40 92 80 108 T160 108 T240 108 T320 108" stroke="hsl(${hue},85%,72%)" stroke-width="4" fill="none"/><circle cx="262" cy="42" r="24" fill="hsl(45,95%,68%)"/>`,
    `<circle cx="70" cy="48" r="30" fill="hsl(48,95%,72%)"/><circle cx="56" cy="40" r="27" fill="hsl(${hue},55%,22%)"/><path d="M0 118 Q53 98 106 118 T213 118 T320 118 V160 H0Z" fill="hsla(${hue},70%,30%,.9)"/>`,
    `<path d="M246 160 L256 66 L268 66 L278 160Z" fill="#46301e"/><circle cx="262" cy="52" r="42" fill="hsl(152,55%,32%)"/><circle cx="226" cy="74" r="26" fill="hsl(152,55%,40%)"/><path d="M0 126 Q53 108 106 126 T213 126 T320 126 V160 H0Z" fill="hsla(${hue},70%,30%,.9)"/>`,
    `<path d="M96 122 L208 122 L188 144 L116 144Z" fill="#5e3a20"/><rect x="149" y="38" width="6" height="86" fill="#3c2818"/><path d="M158 44 L158 118 L206 118Z" fill="#fff3d6"/><path d="M146 56 L146 118 L108 118Z" fill="#ffd68c"/><path d="M0 132 Q53 116 106 132 T213 132 T320 132 V160 H0Z" fill="hsla(${hue},70%,30%,.9)"/>`
  ][motif];
  const stars = Array.from({length:14},(_,i)=>`<circle cx="${(c.number*37+i*53)%320}" cy="${(c.number*17+i*29)%70+8}" r="${1+(i%3)*.7}" fill="#fff3c8" opacity=".85"/>`).join("");
  return `<span class="thumb" aria-hidden="true"><svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice">`+
    `<defs><linearGradient id="g${c.number}" x1="0" y1="0" x2="1" y2="1">`+
    `<stop offset="0" stop-color="hsl(${hue},62%,20%)"/><stop offset="1" stop-color="hsl(${(hue+70)%360},65%,36%)"/></linearGradient></defs>`+
    `<rect width="320" height="160" fill="url(#g${c.number})"/>${stars}${shapes}`+
    `<text x="16" y="146" font-family="system-ui" font-weight="900" font-size="34" fill="#ffffff" opacity=".92">${c.number}</text></svg></span>`;
}

function render() {
  const q = searchEl.value.trim().toLowerCase(), read = readSet();
  const rows = chapters
    .filter((c) => !q || String(c.number).includes(q) || c.title.toLowerCase().includes(q))
    .sort((a, b) => newestFirst ? b.number - a.number : a.number - b.number);
  listEl.replaceChildren(...rows.map((c, i) => {
    const li = document.createElement("li"); li.style.setProperty("--i", i);
    const card = document.createElement("button");
    card.className = "chapter-card" + (read.has(c.number) ? " read" : "");
    card.dataset.number = c.number;
    if (current?.number === c.number) card.setAttribute("aria-current", "true");
    card.innerHTML = thumb(c) + `<span class="num">Chapter ${c.number}</span>` +
      `<span class="ttl"></span><span class="date">${fmtDate(c.release_date)} · ${c.status}</span>`;
    card.querySelector(".ttl").textContent = c.title;
    card.onclick = () => { if (!reduced) { card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip'); } showDetail(c, true); };
    if (!reduced && matchMedia("(hover: hover)").matches) {
      card.onpointermove = (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(700px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-3px)`;
      };
      card.onpointerleave = () => card.style.transform = "";
    }
    li.append(card); return li;
  }));
  emptyEl.hidden = rows.length > 0;
  updateProgress();
}

function applyDetail(c) {
  current = c;
  titleEl.textContent = `Chapter ${c.number}: ${c.title}`;
  metaEl.textContent = `Rilis digital ${fmtDate(c.release_date)} · status ${c.status}` +
    (c.verified ? " · terverifikasi" : " · BELUM TERVERIFIKASI");
  detailEl.textContent = c.summary;
  officialEl.href = c.url;
  markBtn.textContent = readSet().has(c.number) ? "Batalkan tanda dibaca" : "Tandai sudah dibaca";
  listEl.querySelectorAll(".chapter-card").forEach((el) =>
    el.toggleAttribute("aria-current", +el.dataset.number === c.number) ||
    (el.dataset.number == c.number && el.setAttribute("aria-current", "true")));
}

function showDetail(c, scroll) {
  const go = () => { applyDetail(c); if (scroll)
    $("#detail-panel").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" }); };
  if (!reduced && document.startViewTransition) document.startViewTransition(go); else go();
}

markBtn.onclick = () => {
  if (!current) return;
  const read = readSet();
  read.has(current.number) ? read.delete(current.number) : read.add(current.number);
  saveRead(read); render(); applyDetail(current);
};
searchEl.oninput = render;
sortBtn.onclick = () => {
  newestFirst = !newestFirst;
  sortBtn.textContent = newestFirst ? "Urut: terbaru dulu" : "Urut: terlama dulu";
  sortBtn.setAttribute("aria-pressed", String(!newestFirst)); render();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== searchEl) { e.preventDefault(); searchEl.focus(); }
  if (!current || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) return;
  const sorted = [...chapters].sort((a, b) => a.number - b.number);
  const i = sorted.findIndex((c) => c.number === current.number);
  if (e.key === "ArrowRight" && sorted[i + 1]) showDetail(sorted[i + 1], false);
  if (e.key === "ArrowLeft" && sorted[i - 1]) showDetail(sorted[i - 1], false);
});

// Tema gelap/terang
const themeBtn = $("#theme");
const syncTheme = () => {
  const light = document.documentElement.dataset.theme === "light";
  themeBtn.textContent = light ? "Mode gelap" : "Mode terang";
  themeBtn.setAttribute("aria-pressed", String(light));
};
themeBtn.onclick = () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("op-arsip-theme", next); } catch (e) {}
  syncTheme();
};
syncTheme();

// Reveal saat scroll
const io = new IntersectionObserver((es) => es.forEach((e) =>
  e.isIntersecting && e.target.classList.add("in")), { threshold: .15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Canvas ombak/partikel hero — ringan, berhenti saat tab hidden / reduced-motion
(function waves() {
  const cv = $("#waves"); if (!cv || reduced) return;
  const ctx = cv.getContext("2d"); let w, h, t = 0, raf;
  const size = () => { w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight; };
  size(); addEventListener("resize", size);
  const dots = Array.from({ length: 42 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 2 + .6, v: Math.random() * .0006 + .0002 }));
  const frame = () => {
    ctx.clearRect(0, 0, w, h); t += .012;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 14)
        ctx.lineTo(x, h * (.62 + k * .12) + Math.sin(x * .008 + t * (1 + k * .4) + k * 2) * (10 + k * 6));
      ctx.strokeStyle = `hsla(${168 - k * 22}, 75%, ${62 - k * 8}%, ${.5 - k * .12})`;
      ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = "hsla(45, 95%, 78%, .8)";
    dots.forEach((d) => { d.y -= d.v; if (d.y < 0) d.y = 1;
      ctx.beginPath(); ctx.arc(d.x * w, d.y * h, d.s, 0, 7); ctx.fill(); });
    raf = requestAnimationFrame(frame);
  };
  frame();
  document.addEventListener("visibilitychange", () =>
    document.hidden ? cancelAnimationFrame(raf) : frame());
})();

// Alarm Chapter 1202 — 20 Des 2026 15:00 UTC. Tab harus terbuka.
const alarm = $("#alarm");
alarm.onclick = async () => {
  if (!("Notification" in window)) { alarm.textContent = "Notifikasi tidak didukung browser ini"; return; }
  if (Notification.permission === "default") await Notification.requestPermission();
  const delay = new Date("2026-12-20T15:00:00Z") - Date.now();
  if (Notification.permission === "granted" && delay > 0) {
    setTimeout(() => new Notification("Arsip One Piece", { body: "Chapter 1202 — waktunya cek rilis!" }), delay);
    alarm.textContent = "Alarm aktif (tab jangan ditutup)";
  } else if (delay <= 0) alarm.textContent = "Chapter 1202 sudah waktunya — cek MANGA Plus";
  else alarm.textContent = "Izin notifikasi ditolak";
};


// Marquee judul chapter (diisi setelah data termuat)
function fillMarquee() {
  const track = $("#marquee-track"); if (!track) return;
  const items = chapters.map((c) => `<span><b>${c.number}</b> ${c.title.replace(/</g,"&lt;")}</span>`).join("<span>⚓</span>");
  track.innerHTML = items + "<span>⚓</span>" + items + "<span>⚓</span>";
}
// Statistik count-up
(function countUp() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now();
    const tick = (now) => { const p = Math.min(1, (now - t0) / 1400);
      el.textContent = Math.round(target * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
})();
// Parallax hero mengikuti mouse/sentuh + scroll
(function parallax() {
  const hero = document.querySelector(".hero"); if (!hero || reduced) return;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3));
    hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  addEventListener("scroll", () => hero.style.setProperty("--py",
    Math.max(-.5, Math.min(.5, scrollY / 900)).toFixed(3)), { passive: true });
})();
// Tombol suara video motion graphic
(function sound() {
  const v = $("#motion"), b = $("#sound"); if (!v || !b) return;
  if (reduced) { v.removeAttribute("autoplay"); v.pause(); }
  b.onclick = () => { v.muted = !v.muted; if (!v.muted) v.play();
    b.textContent = v.muted ? "🔊 Suara" : "🔇 Bisukan";
    b.setAttribute("aria-pressed", String(!v.muted)); };
})();

async function load() {
  listEl.innerHTML = Array.from({ length: 6 }, () => '<li><div class="skeleton"></div></li>').join("");
  try {
    const embedded = document.querySelector("#arsip-data");
    const data = embedded ? JSON.parse(embedded.textContent)
      : await (await fetch("data.json")).json();
    chapters = data.chapters;
    render(); fillMarquee();
    if (chapters.length) applyDetail(chapters[chapters.length - 1]);
  } catch (e) {
    listEl.replaceChildren(); $("#load-error").hidden = false;
  }
}
load();
