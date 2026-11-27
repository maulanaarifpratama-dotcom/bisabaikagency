import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/geist-mono";
import "./style.css";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { DISTRICTS } from "./data.js";
import { buildWorld, buildPlayer, heightAt, ISLAND_R } from "./world.js";
import { createUI } from "./ui.js";

const $ = (s) => document.querySelector(s);
const TOTAL = DISTRICTS.length;
const coarse = matchMedia("(pointer: coarse)").matches;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowEnd = coarse || navigator.hardwareConcurrency <= 4;

/* Simpanan lokal (hanya kenyamanan, aman jika gagal) */
const store = {
  load() { try { return JSON.parse(localStorage.getItem("bb-agency") || "{}"); } catch { return {}; } },
  save(s) { try { localStorage.setItem("bb-agency", JSON.stringify(s)); } catch {} },
};
const saved = store.load();
const visited = new Set(saved.visited || []);
const gotOrbs = new Set(saved.orbs || []);
let xp = visited.size * 100 + gotOrbs.size * 10;
const persist = () => store.save({ visited: [...visited], orbs: [...gotOrbs] });

/* Suara: hanya setelah pengguna menekan tombol */
let actx = null, soundOn = false, pad = null;
function beep(freqs, dur = 0.12, type = "triangle", vol = 0.06) {
  if (!soundOn) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime;
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0 + i * dur); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i + 1) * dur + 0.1);
      o.connect(g).connect(actx.destination); o.start(t0 + i * dur); o.stop(t0 + (i + 1) * dur + 0.12);
    });
  } catch {}
}
function ambience(on) {
  try {
    if (!on) { if (!pad) return; const p = pad; pad = null; p.gain.gain.linearRampToValueAtTime(0, actx.currentTime + 0.6); setTimeout(() => p.oscs.forEach((o) => o.stop()), 700); return; }
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const gain = actx.createGain(), lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
    gain.gain.value = 0; gain.gain.linearRampToValueAtTime(0.028, actx.currentTime + 2);
    const oscs = [110, 164.8, 220.5, 329.6].map((f, i) => { const o = actx.createOscillator(); o.type = i % 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = (i - 1.5) * 6; o.connect(lp); o.start(); return o; });
    const lfo = actx.createOscillator(), lg = actx.createGain(); lfo.frequency.value = 0.08; lg.gain.value = 120; lfo.connect(lg).connect(lp.frequency); lfo.start(); oscs.push(lfo);
    lp.connect(gain).connect(actx.destination); pad = { gain, oscs };
  } catch {}
}

/* Renderer */
const canvas = $("#stage");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowEnd, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, lowEnd ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x16455c, 45, 170);
const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 900);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), lowEnd ? 0.25 : 0.38, 0.55, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < 0.8 ? 66 : 55; camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

/* Muat */
const manager = new THREE.LoadingManager();
const bar = $("#load-bar");
manager.onProgress = (_, a, b) => (bar.style.width = `${Math.round((a / b) * 100)}%`);
const loader = new THREE.TextureLoader(manager);

await Promise.race([
  Promise.all([document.fonts.load('700 64px "Bricolage Grotesque Variable"'), document.fonts.load('500 30px "Geist Mono Variable"')]),
  new Promise((r) => setTimeout(r, 2500)),
]);

const W = buildWorld(scene, loader, { shadowRes: lowEnd ? 1024 : 2048 });
const nodes = W.districts;
const player = buildPlayer();
scene.add(player.group);
const P = { x: 0, z: 13, vx: 0, vz: 0, yaw: Math.PI, y: heightAt(0, 13), air: 0, vy: 0, grounded: true };
const cam = { yaw: 0, pitch: 0.42, dist: coarse ? 19 : 16, zoom: 1, pos: new THREE.Vector3(0, 40, 80), look: new THREE.Vector3(0, 2, 0) };
camera.position.copy(cam.pos);

/* Partikel: debu, koin, kembang api */
const PMAX = 600;
const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3), pLife = new Float32Array(PMAX), pVel = new Float32Array(PMAX * 3), pMax = new Float32Array(PMAX);
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const pMat = new THREE.PointsMaterial({ size: 0.32, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
const pts = new THREE.Points(pGeo, pMat); pts.frustumCulled = false; scene.add(pts);
let pHead = 0;
const tmpC = new THREE.Color();
function spawn(x, y, z, vx, vy, vz, color, life) {
  const i = pHead; pHead = (pHead + 1) % PMAX;
  pPos.set([x, y, z], i * 3); pVel.set([vx, vy, vz], i * 3); tmpC.set(color); pCol.set([tmpC.r, tmpC.g, tmpC.b], i * 3); pLife[i] = life; pMax[i] = life;
}
function stepParticles(dt) {
  for (let i = 0; i < PMAX; i++) {
    if (pLife[i] <= 0) { pPos[i * 3 + 1] = -50; continue; }
    pLife[i] -= dt; pVel[i * 3 + 1] -= 9 * dt * (pMax[i] > 1 ? 1 : 0.15);
    pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
    const k = pLife[i] / pMax[i]; const f = k < 0.3 ? 0.9 : 0.99;
    pCol[i * 3] *= f; pCol[i * 3 + 1] *= f; pCol[i * 3 + 2] *= f;
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}
function burst(x, y, z, n, color, speed = 9) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random() * Math.PI - 1.57, s = speed * (0.5 + Math.random() * 0.5); spawn(x, y, z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + 3, Math.sin(a) * Math.cos(e) * s, color, 1.6 + Math.random()); }
}
let fireworks = 0, fwT = 0;

/* Toast */
let toastT = null;
function toast(title, sub) {
  $(".toast")?.remove();
  const el = document.createElement("div"); el.className = "toast"; el.innerHTML = `<b>${title}</b>${sub ? `<span>${sub}</span>` : ""}`;
  document.body.appendChild(el); clearTimeout(toastT); toastT = setTimeout(() => el.remove(), 3300);
}

let state = "intro"; // intro | play | modal
let nearId = null, nextId = null;
let target = null, pendingEnter = null;

for (const n of nodes) if (visited.has(n.id)) { n.visited = true; if (n.beamMat) n.beamMat.color.set(0xeef2ef); }
W.orbs.forEach((o, i) => { if (gotOrbs.has(i)) o.visible = false; });

/* UI */
const ui = createUI({
  onOpen() { state = "modal"; target = null; },
  onClose() { state = "play"; },
  onJump(id) { teleport(id); },
  onQuickToggle(show) { if (show && state === "play") state = "modal"; if (!show && state === "modal" && !ui.isModal) state = "play"; },
});
const nameOf = (id) => (id === "hq" ? "Markas Bisabaik" : DISTRICTS.find((d) => d.id === id)?.name);

function pickNext() {
  let best = null, bd = 1e9;
  for (const n of nodes) { if (n.isHQ || n.visited) continue; const d = Math.hypot(P.x - n.pos.x, P.z - n.pos.z); if (d < bd) { bd = d; best = n; } }
  nextId = best ? best.id : visited.size >= TOTAL ? "hq" : null;
  for (const n of nodes) if (n.mark) n.mark.visible = n.id === nextId;
  const el = $("#quest-next"); el.hidden = !nextId; if (nextId) $("#next-name").textContent = nameOf(nextId);
}
function updateQuest() {
  const n = visited.size;
  $("#quest-count").textContent = `${n} / ${TOTAL}  ·  ${xp} XP`;
  $("#quest-bar").style.width = `${(n / TOTAL) * 100}%`;
  $("#quest-text").textContent = n === 0 ? "Ikuti panah ke distrik pertama" : n < TOTAL ? "Explore semua distrik" : "Complete. Buka portal di Markas";
  const done = n >= TOTAL;
  W.hqBeamMat.opacity = done ? 0.28 : 0;
  W.hq.portalMat.emissiveIntensity = done ? 1.8 : 0.7;
  pickNext();
}
updateQuest();

function enter(id) {
  const n = nodes.find((x) => x.id === id);
  if (id !== "hq" && !visited.has(id)) {
    visited.add(id); xp += 100; persist();
    n.visited = true; n.beamMat.color.set(0xeef2ef);
    burst(n.pos.x, n.pos.y + 2, n.pos.z, 60, 0xf47a2b, 7);
    beep([523, 659, 784]);
    const left = TOTAL - visited.size;
    toast(`Distrik baru: ${nameOf(id)}`, left ? `+100 XP · ${left} distrik lagi` : "+100 XP · semua distrik tuntas");
    if (!left) { fireworks = 6; fwT = 0; beep([523, 659, 784, 1047], 0.14); }
  } else if (id === "hq" && visited.size >= TOTAL) { fireworks = 4; fwT = 0; beep([440, 587, 880], 0.1); }
  else beep([440, 587], 0.09);
  updateQuest();
  ui.open(id, visited.size, TOTAL);
}

function teleport(id) {
  const n = nodes.find((x) => x.id === id); if (!n) return;
  const dir = new THREE.Vector3(-n.pos.x, 0, -n.pos.z).normalize();
  P.x = n.pos.x + dir.x * 8; P.z = n.pos.z + dir.z * 8; P.vx = P.vz = 0; target = null; pendingEnter = null;
  if (state === "intro") startGame();
  cam.yaw = Math.atan2(-dir.x, -dir.z) + Math.PI;
  P.yaw = Math.atan2(n.pos.x - P.x, n.pos.z - P.z);
  burst(P.x, P.y + 1, P.z, 30, 0x1fb0d4, 4);
  beep([330, 494], 0.07);
}

function startGame() {
  state = "play";
  $("#intro").classList.add("is-gone");
  $("#hud").hidden = false;
  $("#stick").hidden = !coarse; $("#btn-act").hidden = true;
  if (coarse) $("#help").hidden = true;
  cam.yaw = 0;
  setTimeout(() => toast("Welcome to pulau Bisabaik", visited.size ? `Progress tersimpan: ${visited.size} dari ${TOTAL} distrik` : "Ikuti panah kuning ke distrik pertama"), 900);
}

/* Tombol */
const startBtn = $("#btn-start");
const ready = () => { if (!startBtn.disabled) return; startBtn.disabled = false; startBtn.textContent = "Masuk ke pulau"; $("#intro-keys").textContent = coarse ? "Geser joystick untuk jalan. Seret layar untuk memutar kamera. Ketuk tanah untuk berjalan ke sana." : "WASD untuk jalan, Shift lari, Spasi lompat, E masuk distrik."; };
manager.onLoad = ready; setTimeout(ready, 6000);
startBtn.addEventListener("click", startGame);
$("#btn-quick").addEventListener("click", () => ui.toggleQuick(true));
$("#btn-list").addEventListener("click", () => ui.toggleQuick(true));
$("#quick-close").addEventListener("click", () => { if (state === "intro") startGame(); else if (!ui.isModal) state = "play"; });
$("#btn-map").addEventListener("click", () => { if (state === "play") { state = "modal"; } ui.showJump(visited); });
$("#jump-close").addEventListener("click", () => { if (state === "modal" && !ui.isModal) state = "play"; });
$("#btn-sound").addEventListener("click", (e) => {
  soundOn = !soundOn; e.currentTarget.setAttribute("aria-pressed", String(soundOn)); e.currentTarget.textContent = soundOn ? "Suara nyala" : "Suara mati"; beep([523, 784]); ambience(soundOn);
});
$("#btn-act").addEventListener("click", () => nearId && state === "play" && enter(nearId));
$("#jump").addEventListener("click", (e) => { if (e.target.id === "jump") { $("#jump").hidden = true; if (state === "modal" && !ui.isModal) state = "play"; } });

/* Input */
const keys = new Set();
function jump() { if (!P.grounded) return; P.grounded = false; P.vy = 7.5; beep([392], 0.05, "sine", 0.03); for (let i = 0; i < 8; i++) spawn(P.x, P.y + 0.2, P.z, (Math.random() - 0.5) * 3, 1, (Math.random() - 0.5) * 3, 0xd8d2bd, 0.5); }
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (state === "intro" && k === "enter" && !startBtn.disabled) return startGame();
  if (state !== "play") return;
  if (e.repeat) return;
  if (k === "e" || k === "enter") { if (nearId) enter(nearId); return; }
  if (k === "m") { state = "modal"; ui.showJump(visited); return; }
  if (k === " ") { e.preventDefault(); jump(); return; }
  keys.add(k);
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());
const jumpEl = $("#jump");
new MutationObserver(() => { if (jumpEl.hidden && state === "modal" && !ui.isModal) state = "play"; }).observe(jumpEl, { attributes: true, attributeFilter: ["hidden"] });

/* Joystick */
const stick = $("#stick"), knob = stick.querySelector("i");
const joy = { x: 0, y: 0, on: false };
function joyMove(e) {
  const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy; const m = Math.hypot(dx, dy), max = 46;
  if (m > max) { dx = (dx / m) * max; dy = (dy / m) * max; }
  joy.x = dx / max; joy.y = dy / max; knob.style.transform = `translate(${dx}px, ${dy}px)`;
}
stick.addEventListener("pointerdown", (e) => { joy.on = true; stick.setPointerCapture(e.pointerId); joyMove(e); target = null; });
stick.addEventListener("pointermove", (e) => joy.on && joyMove(e));
const joyEnd = () => { joy.on = false; joy.x = joy.y = 0; knob.style.transform = ""; };
stick.addEventListener("pointerup", joyEnd); stick.addEventListener("pointercancel", joyEnd);

/* Kamera: seret, roda, klik untuk jalan */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let drag = null;
canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (state === "intro") return;
  cam.yaw -= dx * 0.005; cam.pitch = Math.min(1.1, Math.max(0.2, cam.pitch + dy * 0.004));
});
canvas.addEventListener("pointerup", (e) => {
  const d = drag; drag = null;
  if (!d || state !== "play" || d.moved > 8 || performance.now() - d.t > 350) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObject(W.land)[0]; if (!hit) return;
  const p = hit.point; pendingEnter = null;
  let best = null, bd = 9;
  for (const n of nodes) { const dd = Math.hypot(n.pos.x - p.x, n.pos.z - p.z); if (dd < bd) { bd = dd; best = n; } }
  if (best) { const a = Math.atan2(P.x - best.pos.x, P.z - best.pos.z); target = { x: best.pos.x + Math.sin(a) * 6, z: best.pos.z + Math.cos(a) * 6 }; pendingEnter = best.id; }
  else target = { x: p.x, z: p.z };
  for (let i = 0; i < 10; i++) spawn(p.x, p.y + 0.3, p.z, (Math.random() - 0.5) * 2, 2 + Math.random() * 2, (Math.random() - 0.5) * 2, 0xffb02e, 0.6);
});
canvas.addEventListener("wheel", (e) => { cam.dist = Math.min(26, Math.max(8, cam.dist + e.deltaY * 0.01)); }, { passive: true });

/* Peta mini */
const mm = $("#minimap"), mg = mm.getContext("2d");
function drawMap() {
  const s = mm.width, c = s / 2, k = (s / 2 - 8) / ISLAND_R;
  mg.clearRect(0, 0, s, s);
  mg.save(); mg.translate(c, c); mg.rotate(cam.yaw);
  mg.fillStyle = "rgba(60,130,96,0.55)"; mg.beginPath(); mg.arc(0, 0, ISLAND_R * k * 0.95, 0, 6.283); mg.fill();
  for (const n of nodes) {
    mg.fillStyle = n.visited ? "#eef2ef" : n.id === nextId ? "#ffb02e" : "#f47a2b";
    mg.beginPath(); mg.arc(n.pos.x * k, n.pos.z * k, n.isHQ ? 6 : n.id === nextId ? 5.5 : 4.5, 0, 6.283); mg.fill();
    if (n.id === nearId) { mg.strokeStyle = "#f47a2b"; mg.lineWidth = 2; mg.beginPath(); mg.arc(n.pos.x * k, n.pos.z * k, 9, 0, 6.283); mg.stroke(); }
  }
  mg.fillStyle = "#ffd36a"; mg.beginPath(); mg.arc(P.x * k, P.z * k, 3.4, 0, 6.283); mg.fill();
  mg.restore();
  mg.fillStyle = "#eef2ef"; mg.beginPath(); mg.moveTo(c, c - 9); mg.lineTo(c - 5, c + 4); mg.lineTo(c + 5, c + 4); mg.closePath(); mg.fill();
}

/* Loop */
const clock = new THREE.Clock();
let mmT = 0, walk = 0, dustT = 0, stepT = 0;
const fwd = new THREE.Vector3();
const dirEl = $("#quest-dir"), distEl = $("#next-dist");

function tick() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  W.anims.forEach((f) => f(t, dt));
  W.stars.rotation.y = t * 0.002;
  stepParticles(dt);

  if (fireworks > 0) { fwT -= dt; if (fwT <= 0) { fwT = 0.55; fireworks--; const a = Math.random() * 6.283; burst(Math.cos(a) * 6, 12 + Math.random() * 6, Math.sin(a) * 6, 90, [0xf47a2b, 0xffb02e, 0x1fb0d4, 0xeef2ef][fireworks % 4], 7); beep([660 + fireworks * 60], 0.08, "square", 0.02); } }

  if (state === "intro") {
    const a = t * 0.07 + 0.6;
    camera.position.set(Math.sin(a) * 66, 30, Math.cos(a) * 66); cam.pos.copy(camera.position);
    cam.look.set(0, 3, 0); camera.lookAt(cam.look);
  } else {
    if (state === "play") {
      let ix = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0) + joy.x;
      let iz = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - joy.y;
      let mag = Math.hypot(ix, iz);
      if (mag > 1) { ix /= mag; iz /= mag; mag = 1; }
      let run = keys.has("shift") || (mag > 0.92 && joy.on);
      let tx = 0, tz = 0;
      if (mag > 0.05) {
        target = null; pendingEnter = null;
        const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
        tx = ix * cy - iz * sy; tz = -ix * sy - iz * cy;
      } else if (target) {
        const dx = target.x - P.x, dz = target.z - P.z, d = Math.hypot(dx, dz);
        if (d < 0.7) { target = null; if (pendingEnter) { const id = pendingEnter; pendingEnter = null; enter(id); } }
        else { tx = dx / d; tz = dz / d; mag = 1; run = d > 10; }
      }
      const sp = (run ? 12 : 6.5) * (mag > 0 ? Math.min(1, mag) : 0);
      const k = 1 - Math.exp(-dt * (P.grounded ? 10 : 3));
      P.vx += (tx * sp - P.vx) * k; P.vz += (tz * sp - P.vz) * k;
    } else { P.vx *= 0.8; P.vz *= 0.8; }

    P.x += P.vx * dt; P.z += P.vz * dt;
    for (const n of nodes) { const dx = P.x - n.pos.x, dz = P.z - n.pos.z, d = Math.hypot(dx, dz), R = n.radius + 0.5; if (d < R && d > 0.001) { P.x = n.pos.x + (dx / d) * R; P.z = n.pos.z + (dz / d) * R; } }
    const r = Math.hypot(P.x, P.z); if (r > 55) { P.x *= 55 / r; P.z *= 55 / r; }
    const gy = heightAt(P.x, P.z);
    if (!P.grounded) { P.vy -= 22 * dt; P.air += P.vy * dt; if (P.air <= 0) { P.air = 0; P.grounded = true; for (let i = 0; i < 10; i++) spawn(P.x, gy + 0.2, P.z, (Math.random() - 0.5) * 4, 0.8, (Math.random() - 0.5) * 4, 0xd8d2bd, 0.5); } }
    P.y += (gy - P.y) * (1 - Math.exp(-dt * 14));
    const speed = Math.hypot(P.vx, P.vz);
    if (speed > 0.4) { const ty = Math.atan2(P.vx, P.vz); const dy = ((ty - P.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; P.yaw += dy * (1 - Math.exp(-dt * 12)); }
    walk += speed * dt * 1.6;
    const g = P.grounded ? Math.min(1, speed / 6) : 0;
    const sw = Math.sin(walk) * g * 0.45;
    player.legL.position.z = P.grounded ? sw * 0.5 : 0.15; player.legR.position.z = P.grounded ? -sw * 0.5 : 0.15;
    player.body.position.y = Math.abs(Math.sin(walk)) * g * 0.12 + Math.sin(t * 2) * 0.015 + P.air;
    player.body.rotation.z = (reduce ? 0 : -Math.sin(walk) * 0.04) * g;
    player.body.rotation.x = P.grounded ? 0 : -0.25;
    player.shadow.scale.setScalar(Math.max(0.4, 1 - P.air * 0.25)); player.shadow.material.opacity = 0.3 * (1 - P.air * 0.2);
    player.group.position.set(P.x, P.y, P.z); player.group.rotation.y = P.yaw;
    if (P.grounded && speed > 8) { dustT -= dt; if (dustT <= 0) { dustT = 0.06; spawn(P.x - P.vx * 0.05, gy + 0.15, P.z - P.vz * 0.05, (Math.random() - 0.5) * 1.5 - P.vx * 0.15, 1 + Math.random(), (Math.random() - 0.5) * 1.5 - P.vz * 0.15, 0xd8d2bd, 0.55); } }
    if (P.grounded && speed > 1) { stepT -= dt * speed; if (stepT <= 0) { stepT = 5; beep([90 + Math.random() * 30], 0.03, "sine", 0.02); } }

    // kamera ikut, mendekat saat panel terbuka
    const wantZoom = state === "modal" ? 0.62 : 1;
    cam.zoom += (wantZoom - cam.zoom) * (1 - Math.exp(-dt * 3));
    const cp = Math.cos(cam.pitch);
    fwd.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp).multiplyScalar(cam.dist * cam.zoom);
    const want = new THREE.Vector3(P.x + fwd.x, P.y + 1.8 + fwd.y, P.z + fwd.z);
    cam.pos.lerp(want, 1 - Math.exp(-dt * 3.2));
    cam.look.lerp(new THREE.Vector3(P.x, P.y + 1.8 + (1 - cam.zoom) * 3, P.z), 1 - Math.exp(-dt * 6));
    camera.position.copy(cam.pos); camera.lookAt(cam.look);
    const gh = heightAt(camera.position.x, camera.position.z); if (camera.position.y < gh + 1.2) camera.position.y = gh + 1.2;

    // dekat distrik
    let best = null, bd = 9.5;
    for (const n of nodes) { const d = Math.hypot(P.x - n.pos.x, P.z - n.pos.z); if (d < bd) { bd = d; best = n.id; } }
    if (state === "play" && best !== nearId) {
      nearId = best;
      const pr = $("#prompt"); pr.hidden = !nearId;
      if (nearId) { $("#prompt-text").textContent = `Masuk: ${nameOf(nearId)}`; beep([880], 0.05, "sine", 0.03); }
      $("#btn-act").hidden = !(coarse && nearId);
    }
    if (state !== "play" && nearId) { nearId = null; $("#prompt").hidden = true; $("#btn-act").hidden = true; }

    // kompas misi
    if (nextId) {
      const n = nodes.find((x) => x.id === nextId);
      const dx = n.pos.x - P.x, dz = n.pos.z - P.z;
      const ang = Math.atan2(dx, dz) - cam.yaw;
      dirEl.style.transform = `rotate(${(-ang * 180) / Math.PI + 180}deg)`;
      distEl.textContent = `${Math.round(Math.hypot(dx, dz))} m`;
    }

    // koin
    if (state === "play") W.orbs.forEach((o, i) => {
      if (o.visible && Math.hypot(o.position.x - P.x, o.position.z - P.z) < 1.6) { o.visible = false; gotOrbs.add(i); xp += 10; persist(); updateQuest(); burst(o.position.x, o.position.y, o.position.z, 18, 0xffb02e, 3); beep([988, 1318], 0.06, "square", 0.025); }
    });
  }

  // efek distrik
  for (const n of nodes) {
    const tgt = n.id === nearId ? 1 : 0; n.near += (tgt - n.near) * (1 - Math.exp(-dt * 8));
    n.ring.scale.setScalar(1 + n.near * 0.1 + Math.sin(t * 3 + n.pos.x) * 0.015);
    if (!n.isHQ) n.beamMat.opacity = (n.visited ? 0.08 : 0.16) + n.near * 0.25;
  }

  composer.render();
  mmT += dt; if (mmT > 0.05 && state !== "intro") { mmT = 0; drawMap(); }
}
renderer.setAnimationLoop(tick);
// Hemat baterai: berhenti render saat tab tidak terlihat
document.addEventListener("visibilitychange", () => { renderer.setAnimationLoop(document.hidden ? null : tick); if (!document.hidden) clock.getDelta(); });

window.__world = { get state() { return state; }, P, cam, teleport, enter, visited, nodes, jump };
