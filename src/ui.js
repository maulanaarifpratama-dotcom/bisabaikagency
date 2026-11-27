import { DISTRICTS, HQ, CONTACT } from "./data.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const block = {
  stats: (b) => `<div class="stats">${b.items.map(([v, l]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>`,
  text: (b) => `<p class="d-text">${esc(b.text)}</p>`,
  gallery: (b) => `<div class="gallery">${b.items.map((i, n) => `<figure><button type="button" data-lb="${esc(i.src)}" data-cap="${esc(i.cap)}"><img src="${esc(i.src)}" alt="${esc(i.cap)}" loading="lazy" decoding="async"></button><figcaption>${esc(i.cap)}</figcaption></figure>`).join("")}</div>`,
  clips: (b) => `<div class="clips">${b.items.map((c) => `<div class="clip"><div class="clip__v"><img src="${esc(c.poster)}" alt="" loading="lazy"><button class="clip__play" type="button" data-play="${esc(c.src)}" aria-label="Putar: ${esc(c.title)}"><span>&#9654;</span></button></div><h4>${esc(c.title)}</h4><p>${esc(c.note)}</p>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">Lihat asli</a>` : ""}</div>`).join("")}</div>`,
  steps: (b) => `${b.title ? `<p class="steps__title">${esc(b.title)}</p>` : ""}<ol class="steps">${b.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`,
  families: (b) => `<div class="fam">${b.items.map(([t, d]) => `<div><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div>`,
  timeline: (b) => `<div class="tl">${b.items.map(([k, t, n]) => `<div class="tl__row"><time>${esc(k)}</time><div><p>${esc(t)}</p>${n ? `<span class="tl__bar" style="width:${Math.min(100, n * 3.3)}%"></span><span class="tl__n">${n} video</span>` : ""}</div></div>`).join("")}</div>`,
  chips: (b) => `<div class="chips">${b.items.map((c) => `<span>${esc(c)}</span>`).join("")}</div>`,
  sites: (b) => `<div class="sites">${b.items.map(([n, l, img, url]) => `<a class="site" href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(img)}" alt="Beranda ${esc(n)}" loading="lazy" decoding="async"><b>${esc(n)}</b><span>${esc(l)}</span></a>`).join("")}</div>`,
  brands: (b) => `<div class="brands">${b.items.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>`,
  links: (b) => `<div class="links">${b.items.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("")}</div>`,
};

export function renderDistrict(d, headingTag = "h2") {
  const body = d.blocks.map((b) => `<div class="d-block">${block[b.t](b)}</div>`).join("");
  return `<p class="d-tag">${esc(d.tag)}</p><${headingTag} class="d-title" id="panel-title">${esc(d.name)}</${headingTag}><p class="d-blurb">${esc(d.blurb)}</p>${body}`;
}

function renderHQ(visited, total) {
  const done = visited >= total;
  return `<p class="d-tag">${esc(HQ.tag)}</p><h2 class="d-title" id="panel-title">${esc(HQ.name)}</h2>
  <p class="d-blurb">${done ? "Semua distrik sudah lo jelajahi. Sekarang giliran project lo." : `Baru ${visited} dari ${total} distrik. Santai, brief bisa dikirim kapan saja.`}</p>
  <div class="d-block"><p class="d-text">Tulis target, budget range, dan deadline. Kami balas dengan first step yang konkret, bukan deck 40 halaman.</p></div>
  <div class="d-block"><p class="steps__title">Scope yang kami handle</p><ol class="steps"><li>Paid ads</li><li>Content plan dan calendar</li><li>Creative dan poster</li><li>Video dan motion</li><li>UGC dan affiliate</li><li>E-commerce ops</li><li>Website</li><li>System dan AI</li></ol></div>
  <div class="d-block cta">
    <a class="btn btn--primary" href="${CONTACT.wa}" target="_blank" rel="noopener">Kirim brief via WhatsApp</a>
    <a class="btn btn--ghost" href="${CONTACT.email}">Kirim via email</a>
    <a class="btn btn--ghost" href="${CONTACT.ig}" target="_blank" rel="noopener">@bisabaikagency di Instagram</a>
  </div>`;
}

export function createUI({ onOpen, onClose, onJump, onQuickToggle }) {
  const panel = $("#panel"), pbody = $("#panel-body"), pscroll = $("#panel-scroll");
  let lastFocus = null;
  let current = null;

  function open(id, visited, total) {
    const d = id === "hq" ? null : DISTRICTS.find((x) => x.id === id);
    pbody.innerHTML = id === "hq" ? renderHQ(visited, total) : renderDistrict(d);
    panel.hidden = false;
    panel.classList.remove("is-in"); void panel.offsetWidth; panel.classList.add("is-in");
    pscroll.scrollTop = 0;
    lastFocus = document.activeElement;
    $("#panel-close").focus({ preventScroll: true });
    current = id;
    onOpen?.(id);
  }
  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    pbody.innerHTML = "";
    current = null;
    lastFocus?.focus?.({ preventScroll: true });
    onClose?.();
  }
  $("#panel-close").addEventListener("click", close);

  // delegasi: lightbox dan klip
  function delegate(e) {
    const lb = e.target.closest("[data-lb]");
    if (lb) {
      const el = document.createElement("div");
      el.className = "lb";
      el.innerHTML = `<img src="${lb.dataset.lb}" alt="${lb.dataset.cap}"><p>${lb.dataset.cap}</p>`;
      el.addEventListener("click", () => el.remove());
      document.body.appendChild(el);
      return;
    }
    const pl = e.target.closest("[data-play]");
    if (pl) {
      const box = pl.closest(".clip__v");
      box.querySelectorAll("video").forEach((v) => v.pause());
      const v = document.createElement("video");
      v.src = pl.dataset.play; v.controls = true; v.autoplay = true; v.playsInline = true;
      box.innerHTML = ""; box.appendChild(v);
      v.play().catch(() => {});
    }
  }
  panel.addEventListener("click", delegate);
  $("#quick").addEventListener("click", delegate);

  // jump menu
  const jump = $("#jump");
  function buildJump(visitedSet) {
    $("#jump-list").innerHTML = DISTRICTS.map((d) => `<li class="${visitedSet.has(d.id) ? "is-done" : ""}"><button type="button" data-id="${d.id}"><span>${esc(d.name)}</span><small>${visitedSet.has(d.id) ? "dikunjungi" : esc(d.tag)}</small></button></li>`).join("") +
      `<li><button type="button" data-id="hq"><span>${esc(HQ.name)}</span><small>${esc(HQ.tag)}</small></button></li>`;
  }
  $("#jump-list").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    jump.hidden = true;
    onJump?.(b.dataset.id);
  });
  $("#jump-close").addEventListener("click", () => (jump.hidden = true));

  // versi cepat
  const quick = $("#quick");
  let quickBuilt = $("#quick-body").children.length > 0; // sudah di-prerender saat build
  function toggleQuick(show) {
    if (show && !quickBuilt) {
      $("#quick-body").innerHTML = DISTRICTS.map((d) => `<section id="q-${d.id}">${renderDistrict(d, "h2").replace('id="panel-title"', "")}</section>`).join("") +
        `<section>${renderHQ(0, DISTRICTS.length).replace('id="panel-title"', "")}</section>`;
      quickBuilt = true;
    }
    quick.hidden = !show;
    if (show) $("#quick-close").focus({ preventScroll: true });
    onQuickToggle?.(show);
  }
  $("#quick-close").addEventListener("click", () => toggleQuick(false));

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const lb = document.querySelector(".lb");
    if (lb) return lb.remove();
    if (!jump.hidden) return (jump.hidden = true);
    if (!panel.hidden) return close();
    if (!quick.hidden) toggleQuick(false);
  });

  return {
    open, close, buildJump, toggleQuick,
    get current() { return current; },
    get isModal() { return !panel.hidden || !jump.hidden || !quick.hidden; },
    showJump(set) { buildJump(set); jump.hidden = false; jump.querySelector("button")?.focus(); },
  };
}
