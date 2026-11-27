import * as THREE from "three";
import { DISTRICTS } from "./data.js";

export const RING_R = 34;
export const ISLAND_R = 58;
const ACCENT = 0xf47a2b;
const CREAM = 0xeef2ef;
const PAL = { ink: 0x0d3550, deep: 0x082033, teal: 0x1b8aa6, mint: 0x7fd3e6, steel: 0x5c7f93, cream: CREAM, orange: ACCENT, dark: 0x061626 };

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const n = Math.sin(x * 0.11) + Math.sin(z * 0.13 + 1.7) + Math.sin((x + z) * 0.07) * 1.4 + Math.sin(x * 0.21 - z * 0.17) * 0.5;
  const inner = sstep(10, 16, r) * (1 - sstep(18, 24, r));
  const outer = sstep(44, 50, r);
  const shore = sstep(53, 66, r);
  return n * 1.1 * (inner * 0.8 + outer) + 0.2 * (inner + outer) - 4.8 * shore;
}

export function districtPos(i) {
  const a = (i / DISTRICTS.length) * Math.PI * 2 - Math.PI / 2;
  return new THREE.Vector3(Math.cos(a) * RING_R, 0, Math.sin(a) * RING_R);
}

const m = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0.05, ...o });
const glow = (color, k = 1.2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, flatShading: true });

function mesh(geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); return o; }
const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (rt, rb, h, mat, x, y, z, s = 10) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat, x, y, z);

function label(title, sub) {
  const c = document.createElement("canvas");
  c.width = 768; c.height = 192;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(7,26,43,0.92)";
  g.beginPath(); g.roundRect(4, 4, 760, 184, 22); g.fill();
  g.strokeStyle = "rgba(238,242,239,0.25)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#1fb0d4"; g.font = "500 30px 'Geist Mono Variable', monospace"; g.textBaseline = "alphabetic";
  g.fillText(sub.toUpperCase(), 36, 68);
  g.fillStyle = "#eef2ef"; g.font = "700 64px 'Bricolage Grotesque Variable', system-ui, sans-serif";
  g.fillText(title, 36, 142, 700);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(10, 2.5, 1);
  return s;
}

export function buildWorld(scene, loader, { shadowRes = 2048 } = {}) {
  const anims = [];
  const tex = (url) => { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const screen = (url, w, h, x, y, z, ry = 0) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(url), toneMapped: false }));
    p.position.set(x, y, z); p.rotation.y = ry; return p;
  };

  /* Langit */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x061626) }, mid: { value: new THREE.Color(0x14506a) }, low: { value: new THREE.Color(0xff9a5c) } },
    vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 p; uniform vec3 top; uniform vec3 mid; uniform vec3 low; void main(){ float h = clamp(p.y,-0.2,1.0); vec3 c = mix(low, mid, smoothstep(-0.05,0.28,h)); c = mix(c, top, smoothstep(0.25,0.9,h)); gl_FragColor = vec4(c,1.0); }",
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), skyMat);
  scene.add(sky);
  const starGeo = new THREE.BufferGeometry();
  const sp = []; for (let i = 0; i < 380; i++) { const a = Math.random() * 6.283, e = 0.25 + Math.random() * 1.1, r = 400; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false }));
  scene.add(stars);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 12), new THREE.MeshBasicMaterial({ color: 0xffb27a, fog: false }));
  sun.position.set(-260, 38, -300); scene.add(sun);

  /* Cahaya */
  scene.add(new THREE.HemisphereLight(0xffd7b8, 0x2a5a60, 1.7));
  const dl = new THREE.DirectionalLight(0xffb888, 2.8); dl.position.set(-60, 50, -70); scene.add(dl, dl.target);
  dl.castShadow = true; dl.shadow.mapSize.set(shadowRes, shadowRes); dl.shadow.bias = -0.0006; dl.shadow.normalBias = 0.04;
  Object.assign(dl.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 220 });
  scene.add(new THREE.AmbientLight(0x7fb0ba, 0.5));

  /* Laut */
  const seaGeo = new THREE.PlaneGeometry(700, 700, 48, 48); seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, m(0x0c3a52, { roughness: 0.35, metalness: 0.25 }));
  sea.position.y = -0.9; scene.add(sea);
  const seaBase = Float32Array.from(seaGeo.attributes.position.array);
  let seaTick = 0;
  anims.push((t) => {
    if (seaTick++ % 2) return;
    const p = seaGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = seaBase[i * 3], z = seaBase[i * 3 + 2];
      p.setY(i, Math.sin(x * 0.05 + t * 0.7) * 0.25 + Math.cos(z * 0.06 + t * 0.55) * 0.22);
    }
    p.needsUpdate = true;
  });

  /* Pulau */
  const size = 150, seg = 100;
  let g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
  g = g.toNonIndexed(); g.computeVertexNormals();
  const cols = []; const dpos = DISTRICTS.map((_, i) => districtPos(i));
  const cA = new THREE.Color(0x2a6a52), cB = new THREE.Color(0x3b8a60), cH = new THREE.Color(0x5b9d68), cS = new THREE.Color(0xb7b08c), cP = new THREE.Color(0xd8d2bd), cD = new THREE.Color(0x1b4a50);
  const P = g.attributes.position, tmp = new THREE.Color();
  for (let i = 0; i < P.count; i += 3) {
    const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3;
    const r = Math.hypot(x, z);
    const k = (Math.sin(x * 0.9) * Math.cos(z * 0.8) + 1) * 0.5;
    tmp.copy(cA).lerp(cB, k);
    tmp.lerp(cH, Math.min(1, Math.max(0, y / 2)));
    if (y < 0.25 && r > 50) tmp.lerp(cS, 0.9);
    if (y < -1.2) tmp.lerp(cD, 0.85);
    let onPath = r < 9;
    for (const d of dpos) {
      const l = d.x * d.x + d.z * d.z, t = Math.max(0, Math.min(1, (x * d.x + z * d.z) / l));
      if (Math.hypot(x - d.x * t, z - d.z * t) < 1.9 && t > 0.2 && t < 0.97) { onPath = true; break; }
    }
    if (onPath && y > -0.5) tmp.lerp(cP, 0.82);
    for (let j = 0; j < 3; j++) cols.push(tmp.r, tmp.g, tmp.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const land = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  land.receiveShadow = true;
  scene.add(land);

  /* Buih pantai */
  const foamGeo = new THREE.RingGeometry(50.5, 54.5, 96); foamGeo.rotateX(-Math.PI / 2);
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xdff3ee, transparent: true, opacity: 0.35, depthWrite: false });
  const foam = new THREE.Mesh(foamGeo, foamMat); foam.position.y = -0.55; scene.add(foam);
  anims.push((t) => { foamMat.opacity = 0.22 + Math.sin(t * 0.9) * 0.12; foam.scale.setScalar(1 + Math.sin(t * 0.9) * 0.012); });

  /* Pohon, batu */
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
  const spots = [];
  for (let i = 0; i < 520 && spots.length < 150; i++) {
    const a = rnd() * 6.283, r = 6 + rnd() * 52, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (r < 44) continue;
    if (dpos.some((d) => Math.hypot(d.x - x, d.z - z) < 10)) continue;
    const y = heightAt(x, z); if (y < 0.1) continue;
    spots.push([x, y, z, 0.8 + rnd() * 0.9]);
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 6), m(0x5a3d2b), spots.length);
  const leaf = new THREE.InstancedMesh(new THREE.ConeGeometry(1.1, 2.8, 7), m(0x2f7d5a), spots.length);
  const leaf2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.8, 2.1, 7), m(0x3d9566), spots.length);
  const d = new THREE.Object3D();
  spots.forEach(([x, y, z, s], i) => {
    d.position.set(x, y + 0.6 * s, z); d.scale.setScalar(s); d.rotation.y = i; d.updateMatrix(); trunk.setMatrixAt(i, d.matrix);
    d.position.set(x, y + 2.1 * s, z); d.updateMatrix(); leaf.setMatrixAt(i, d.matrix);
    d.position.set(x, y + 3.3 * s, z); d.updateMatrix(); leaf2.setMatrixAt(i, d.matrix);
  });
  trunk.castShadow = leaf.castShadow = leaf2.castShadow = true;
  scene.add(trunk, leaf, leaf2);
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.7, 0), m(0x6a8085), 40);
  for (let i = 0, n = 0; i < 200 && n < 40; i++) {
    const a = rnd() * 6.283, r = 8 + rnd() * 48, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (dpos.some((p) => Math.hypot(p.x - x, p.z - z) < 9) || r < 10) continue;
    d.position.set(x, heightAt(x, z) + 0.2, z); d.scale.set(0.6 + rnd() * 1.1, 0.5 + rnd() * 0.8, 0.6 + rnd() * 1.1); d.rotation.set(rnd(), rnd() * 6, rnd()); d.updateMatrix(); rocks.setMatrixAt(n++, d.matrix);
  }
  scene.add(rocks);

  /* Awan */
  const clouds = [];
  const cm = new THREE.MeshStandardMaterial({ color: 0xffd9c0, flatShading: true, roughness: 1, transparent: true, opacity: 0.85, emissive: 0x5a3a2c, emissiveIntensity: 0.4 });
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group();
    for (let j = 0; j < 4; j++) { const s = mesh(new THREE.IcosahedronGeometry(2 + rnd() * 2.2, 0), cm, j * 3 - 4, rnd() * 1.2, rnd() * 2); s.scale.y = 0.55; c.add(s); }
    const a = rnd() * 6.283, r = 50 + rnd() * 90;
    c.position.set(Math.cos(a) * r, 24 + rnd() * 18, Math.sin(a) * r); c.scale.setScalar(1.3 + rnd());
    c.userData.sp = 0.4 + rnd() * 0.5; scene.add(c); clouds.push(c);
  }
  anims.push((t, dt) => clouds.forEach((c) => { c.position.x += c.userData.sp * dt; if (c.position.x > 150) c.position.x = -150; }));

  /* Kunang-kunang */
  const FF = 140, ffPos = new Float32Array(FF * 3), ffSeed = [];
  for (let i = 0; i < FF; i++) { const a = rnd() * 6.283, r = 6 + rnd() * 48; ffPos[i * 3] = Math.cos(a) * r; ffPos[i * 3 + 2] = Math.sin(a) * r; ffPos[i * 3 + 1] = 1 + rnd() * 4; ffSeed.push(rnd() * 6.28); }
  const ffGeo = new THREE.BufferGeometry(); ffGeo.setAttribute("position", new THREE.BufferAttribute(ffPos, 3));
  scene.add(new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xffb27a, size: 0.28, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
  anims.push((t) => { for (let i = 0; i < FF; i++) ffPos[i * 3 + 1] = 1.6 + Math.sin(t * 0.8 + ffSeed[i]) * 1.2 + (i % 3) * 0.8; ffGeo.attributes.position.needsUpdate = true; });

  /* Distrik */
  const districts = [];
  const plazaMat = m(PAL.ink, { roughness: 0.9 });
  const ringGeo = new THREE.RingGeometry(5.6, 6.1, 56); ringGeo.rotateX(-Math.PI / 2);

  function plaza(group, x, z) {
    const y = heightAt(x, z);
    group.position.set(x, y, z);
    group.lookAt(0, y, 0);
    group.add(cyl(7, 7.4, 0.35, plazaMat, 0, 0.1, 0, 40));
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 }));
    ring.position.y = 0.32; group.add(ring);
    const beamMat = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beam = mesh(new THREE.CylinderGeometry(0.5, 0.9, 36, 14, 1, true), beamMat, 0, 18, 0); group.add(beam);
    return { ring, beam, beamMat };
  }

  const build = {
    tower(gr) {
      const w = m(PAL.cream), o = glow(ACCENT, 0.9);
      gr.add(box(4.2, 2.4, 4.2, m(PAL.steel), 0, 1.4, 0), box(3.2, 3, 3.2, w, 0, 4, 0), box(2.3, 3, 2.3, m(PAL.teal), 0, 7, 0), box(1.4, 2.4, 1.4, w, 0, 9.8, 0), cyl(0.07, 0.07, 3, m(PAL.cream), 0, 12.4, 0, 6), mesh(new THREE.SphereGeometry(0.28, 10, 8), o, 0, 14, 0));
      const boards = new THREE.Group(); boards.position.y = 6;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283; const bb = box(1.9, 1.1, 0.12, glow(i % 2 ? ACCENT : 0x1fb0d4, 0.8), Math.cos(a) * 3.4, (i % 3) * 0.9 - 0.8, Math.sin(a) * 3.4); bb.rotation.y = -a + Math.PI / 2; boards.add(bb);
      }
      gr.add(boards); anims.push((t) => (boards.rotation.y = t * 0.4));
    },
    library(gr) {
      const w = m(PAL.cream);
      gr.add(box(8, 0.5, 5, m(PAL.steel), 0, 0.5, 0), box(7, 3.4, 4, m(PAL.ink), 0, 2.4, -0.2), box(7.8, 0.5, 4.8, w, 0, 4.4, 0), box(5, 0.5, 3.8, w, 0, 4.9, 0), box(3, 0.6, 3, w, 0, 5.4, 0));
      for (let i = 0; i < 5; i++) gr.add(cyl(0.22, 0.22, 3.6, w, -3 + i * 1.5, 2.4, 2.2, 8));
      const cols = [ACCENT, 0x1fb0d4, CREAM, 0x2c7a7b];
      for (let i = 0; i < 10; i++) gr.add(box(0.3, 1.2 + (i % 3) * 0.3, 0.8, glow(cols[i % 4], 0.35), -3.2 + i * 0.7, 1.7, -1.2));
    },
    garden(gr) {
      const counts = [5, 10, 30, 26, 25];
      counts.forEach((n, i) => {
        const x = -4 + i * 2; const h = 0.8 + n * 0.1;
        const stem = cyl(0.1, 0.14, h, m(0x3d9566), x, h / 2 + 0.3, 0, 6);
        const bloom = mesh(new THREE.IcosahedronGeometry(0.5 + n * 0.02, 0), glow(i % 2 ? ACCENT : 0xeef2ef, 0.55), x, h + 0.6, 0);
        gr.add(stem, bloom, box(1.5, 0.5, 1.5, m(0x5a3d2b), x, 0.4, 0));
        anims.push((t) => { bloom.position.y = h + 0.6 + Math.sin(t * 1.3 + i) * 0.12; stem.rotation.z = Math.sin(t + i) * 0.03; });
      });
      gr.add(box(11, 0.15, 3.2, m(0x1c4a3d), 0, 0.3, 0));
    },
    gallery(gr) {
      const imgs = ["/img/shop/nonprofit-operations-os-bundle.webp", "/img/shop/grant-opportunity-tracker.webp", "/img/shop/giving-tuesday-planner.webp"];
      imgs.forEach((u, i) => {
        const a = (i - 1) * 0.7; const f = new THREE.Group(); f.position.set(Math.sin(a) * 4.4, 0, Math.cos(a) * 1.4 - 1); f.rotation.y = a;
        f.add(box(3.4, 3.4, 0.25, m(PAL.cream), 0, 3, 0), screen(u, 3, 3, 0, 3, 0.15), cyl(0.12, 0.12, 1.4, m(PAL.steel), -1, 0.9, -0.2, 6), cyl(0.12, 0.12, 1.4, m(PAL.steel), 1, 0.9, -0.2, 6));
        gr.add(f); anims.push((t) => (f.position.y = Math.sin(t * 0.9 + i) * 0.12));
      });
    },
    studio(gr) {
      gr.add(box(8, 5, 4.5, m(PAL.ink), 0, 2.8, -0.5), box(8.4, 0.5, 4.9, m(PAL.steel), 0, 5.5, -0.5));
      gr.add(screen("/video/donasi-mengalir.jpg", 2.4, 4.2, -2, 2.9, 1.8), screen("/video/relawan-ke-12.jpg", 2.4, 4.2, 0.4, 2.9, 1.8), screen("/video/mitos-gaji.jpg", 2.4, 4.2, 2.8, 2.9, 1.8));
      const clap = new THREE.Group(); clap.position.set(0, 7, -0.5); clap.add(box(3, 0.7, 0.4, m(PAL.cream), 0, 0, 0)); const arm = box(3, 0.4, 0.4, glow(ACCENT, 0.8), 0, 0.5, 0); arm.geometry.translate(1.5, 0, 0); arm.position.x = -1.5; clap.add(arm);
      gr.add(clap); anims.push((t) => (arm.rotation.z = Math.max(0, Math.sin(t * 2.2)) * 0.55));
      [-3, 3].forEach((x) => { const l = cyl(0.15, 0.5, 1.2, glow(0xffd9a8, 1.1), x, 6.4, 2, 8); l.rotation.x = 0.7; gr.add(l); });
    },
    booth(gr) {
      gr.add(box(6, 0.4, 4, m(PAL.steel), 0, 0.5, 0), box(5, 1.3, 1.4, m(PAL.cream), 0, 1.3, 0.8));
      for (let i = 0; i < 6; i++) gr.add(box(1, 0.35, 3.4, m(i % 2 ? PAL.cream : PAL.orange), -2.5 + i * 1, 3.9 + (i % 2) * 0.02, 0.4));
      [-2.5, 2.5].forEach((x) => gr.add(cyl(0.1, 0.1, 3.4, m(PAL.cream), x, 2.2, 2, 6)));
      const phone = box(1.6, 3, 0.2, m(PAL.dark), 3.4, 2.4, -1.2); gr.add(phone, screen("/video/email-program-officer.jpg", 1.4, 2.5, 3.4, 2.4, -1.08));
      const rl = mesh(new THREE.TorusGeometry(0.9, 0.12, 8, 24), glow(0xfff1dc, 1.4), -3.2, 3.2, -1); gr.add(rl, cyl(0.07, 0.07, 3, m(PAL.steel), -3.2, 1.7, -1, 6));
      const hearts = []; for (let i = 0; i < 4; i++) { const h = mesh(new THREE.OctahedronGeometry(0.28, 0), glow(ACCENT, 1), 3.4, 4.2, -1.2); hearts.push(h); gr.add(h); }
      anims.push((t) => hearts.forEach((h, i) => { const k = (t * 0.5 + i / 4) % 1; h.position.set(3.4 + Math.sin(k * 8) * 0.5, 4 + k * 3, -1.2); h.scale.setScalar(1 - k); h.rotation.y = t * 2; }));
    },
    port(gr) {
      const cc = [ACCENT, 0x2c7a7b, CREAM, 0x5b7c88];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) gr.add(box(2.4, 1.3, 1.2, m(cc[(i + j) % 4]), -3 + i * 2.6, 0.9 + j * 1.35, -1.8));
      gr.add(box(2.4, 1.3, 1.2, m(cc[1]), 3, 0.9, 1.6));
      const crane = new THREE.Group(); crane.position.set(3, 0, -1);
      crane.add(box(0.5, 7, 0.5, m(PAL.orange), 0, 3.7, 0), box(0.5, 0.5, 6, m(PAL.orange), 0, 7.2, 2), cyl(0.04, 0.04, 3, m(PAL.cream), 0, 5.6, 3.8, 4), box(0.8, 0.5, 0.8, m(PAL.steel), 0, 4, 3.8));
      gr.add(crane); anims.push((t) => (crane.rotation.y = Math.sin(t * 0.5) * 0.5));
    },
    workshop(gr) {
      gr.add(box(7, 3.6, 5, m(PAL.cream), 0, 2.1, -0.6));
      const roof = mesh(new THREE.ConeGeometry(5.6, 2.2, 4), m(PAL.ink), 0, 5.2, -0.6); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; gr.add(roof);
      const u = ["/img/sites/site-impactory.webp", "/img/sites/site-halalpro.webp", "/img/sites/site-littlechamp.webp"];
      u.forEach((s, i) => { gr.add(box(2.1, 1.6, 0.12, m(PAL.dark), -2.3 + i * 2.3, 2.4, 2), screen(s, 1.95, 1.45, -2.3 + i * 2.3, 2.4, 2.08)); });
      const gear = mesh(new THREE.TorusGeometry(0.8, 0.28, 6, 8), glow(ACCENT, 0.9), 0, 7.3, -0.6); gr.add(gear); anims.push((t) => (gear.rotation.z = t));
    },
    lab(gr) {
      const dome = mesh(new THREE.SphereGeometry(3, 18, 10, 0, 6.283, 0, 1.571), m(PAL.cream), 0, 1.2, -0.5); gr.add(dome, cyl(3, 3, 1.2, m(PAL.steel), 0, 0.7, -0.5, 18));
      for (let i = 0; i < 4; i++) { const r = box(0.9, 2.6, 1, m(PAL.dark), -3.4 + i * 1.1, 1.6, 2.3); gr.add(r); for (let k = 0; k < 4; k++) { const led = box(0.12, 0.12, 0.05, glow(k % 2 ? ACCENT : 0x1fb0d4, 1.2), -3.4 + i * 1.1, 0.7 + k * 0.5, 2.82); gr.add(led); anims.push((t) => (led.visible = Math.sin(t * 3 + i * 2 + k * 5) > -0.3)); } }
      const dish = mesh(new THREE.ConeGeometry(1.2, 0.8, 12, 1, true), m(PAL.cream, { side: THREE.DoubleSide }), 3.6, 5, -1.5); dish.rotation.x = 2.4; gr.add(dish, cyl(0.1, 0.1, 4, m(PAL.steel), 3.6, 2.8, -1.5, 6));
      anims.push((t) => (dish.rotation.y = t * 0.6));
    },
    observatory(gr) {
      gr.add(cyl(2.4, 3, 6, m(PAL.ink), 0, 3.4, 0, 14), mesh(new THREE.SphereGeometry(2.6, 18, 10, 0, 6.283, 0, 1.571), m(PAL.cream), 0, 6.4, 0));
      const tel = cyl(0.35, 0.5, 4, m(PAL.steel), 0, 8.3, 0, 8); tel.rotation.z = 0.7; gr.add(tel);
      const orb = new THREE.Group(); orb.position.y = 6.5;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; orb.add(mesh(new THREE.IcosahedronGeometry(0.34, 0), glow(i % 2 ? ACCENT : 0x1fb0d4, 1.1), Math.cos(a) * 4.4, Math.sin(a * 2) * 1.2, Math.sin(a) * 4.4)); }
      gr.add(orb, mesh(new THREE.TorusGeometry(4.4, 0.04, 6, 48), glow(0xeef2ef, 0.5), 0, 6.5, 0));
      gr.children[gr.children.length - 1].rotation.x = Math.PI / 2;
      anims.push((t) => { orb.rotation.y = t * 0.5; tel.rotation.y = t * 0.3; });
    },
    hall(gr) {
      const w = m(PAL.cream);
      gr.add(box(8, 0.6, 5, m(PAL.steel), 0, 0.5, 0), box(7, 0.4, 4, w, 0, 1, 0), box(6.4, 3.4, 3, m(PAL.teal), 0, 2.9, -0.6));
      for (let i = 0; i < 4; i++) gr.add(cyl(0.25, 0.3, 3.6, w, -2.7 + i * 1.8, 3, 1.4, 10));
      const roof = mesh(new THREE.CylinderGeometry(0.01, 4.4, 1.6, 3), w, 0, 5.7, 0); roof.rotation.set(Math.PI / 2, 0, Math.PI / 2); roof.scale.set(1, 1.5, 0.6); gr.add(box(7.2, 0.4, 4, w, 0, 4.9, 0), roof);
      gr.add(box(2.8, 1.9, 0.1, m(PAL.dark), 0, 2.9, 0.95), screen("/img/brands/mendag-audiensi.webp", 2.6, 1.73, 0, 2.9, 1.02));
      const star = mesh(new THREE.OctahedronGeometry(0.7, 0), glow(0xffb02e, 1.2), 0, 7.6, 0); gr.add(star);
      anims.push((t) => { star.rotation.y = t * 1.2; star.position.y = 7.6 + Math.sin(t * 1.5) * 0.2; });
    },
    harbor(gr) {
      gr.add(box(9, 0.5, 5, m(0x6a4b36), 0, 0.5, 0));
      const cs = [ACCENT, CREAM, 0x2c7a7b, 0x1fb0d4, 0x5b7c88];
      for (let i = 0; i < 5; i++) {
        const x = -3.6 + i * 1.8; gr.add(cyl(0.08, 0.08, 6 - (i % 2), m(PAL.cream), x, 3.4, 0, 6));
        const f = box(1.5, 0.9, 0.05, glow(cs[i], 0.5), x + 0.8, 5.4 - (i % 2), 0); gr.add(f); anims.push((t) => (f.rotation.y = Math.sin(t * 1.6 + i) * 0.25));
      }
    },
  };

  DISTRICTS.forEach((dd, i) => {
    const p = dpos[i]; const gr = new THREE.Group();
    const fx = plaza(gr, p.x, p.z);
    build[dd.kind](gr);
    const lb = label(dd.name, dd.tag); lb.position.set(0, 10.6, 0); gr.add(lb);
    gr.traverse((o) => { if (o.isMesh && !o.material.transparent && o !== fx.ring) { o.castShadow = true; o.receiveShadow = true; } });
    const mark = new THREE.Group(); mark.position.y = 12.4; mark.visible = false;
    const cone = mesh(new THREE.ConeGeometry(0.7, 1.4, 4), glow(0xffb02e, 1.3)); cone.rotation.x = Math.PI; mark.add(cone, mesh(new THREE.TorusGeometry(1.1, 0.08, 6, 24), glow(0xffb02e, 1), 0, -1.1, 0));
    mark.children[1].rotation.x = Math.PI / 2; gr.add(mark);
    anims.push((t) => { if (!mark.visible) return; mark.position.y = 12.4 + Math.sin(t * 3) * 0.35; mark.rotation.y = t * 1.5; });
    scene.add(gr);
    districts.push({ id: dd.id, group: gr, pos: new THREE.Vector3(p.x, heightAt(p.x, p.z), p.z), radius: 4.2, ...fx, label: lb, mark, near: 0, visited: false });
  });

  /* Markas (portal) */
  const hq = new THREE.Group(); hq.position.set(0, heightAt(0, 0), 0); scene.add(hq);
  hq.add(cyl(6.5, 7, 0.4, plazaMat, 0, 0.1, 0, 40));
  const hqRingMat = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 });
  const hqRing = new THREE.Mesh(ringGeo, hqRingMat); hqRing.position.y = 0.35; hq.add(hqRing);
  const portal = mesh(new THREE.TorusGeometry(2.8, 0.34, 10, 40), glow(ACCENT, 0.7), 0, 3.6, 0); hq.add(portal);
  const disc = mesh(new THREE.CircleGeometry(2.5, 36), new THREE.MeshBasicMaterial({ color: 0xff7a2f, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 3.6, 0); hq.add(disc);
  hq.add(box(0.7, 3.6, 0.7, m(PAL.cream), -2.8, 1.9, 0), box(0.7, 3.6, 0.7, m(PAL.cream), 2.8, 1.9, 0));
  const hqLabel = label("Markas Bisabaik", "Mulai proyek"); hqLabel.position.set(0, 8, 0); hq.add(hqLabel);
  const hqBeamMat = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  hq.add(mesh(new THREE.CylinderGeometry(0.8, 1.2, 40, 14, 1, true), hqBeamMat, 0, 20, 0));
  anims.push((t) => { portal.rotation.z = t * 0.4; disc.material.opacity = 0.18 + Math.sin(t * 2) * 0.06; });
  hq.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  const hqNode = { id: "hq", group: hq, pos: new THREE.Vector3(0, heightAt(0, 0), 0), radius: 3.4, ring: hqRing, beamMat: hqBeamMat, near: 0, visited: false, isHQ: true, portalMat: portal.material };
  districts.push(hqNode);

  /* Koin XP */
  const orbs = [];
  const orbGeo = new THREE.OctahedronGeometry(0.42, 0), orbMat = glow(0xffb02e, 1.1);
  for (let i = 0; i < 36; i++) {
    const a = rnd() * 6.283, r = 10 + rnd() * 44; const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (dpos.some((q) => Math.hypot(q.x - x, q.z - z) < 8)) { i--; continue; }
    const o = new THREE.Mesh(orbGeo, orbMat); o.position.set(x, heightAt(x, z) + 1.1, z); o.userData.y = o.position.y; scene.add(o); orbs.push(o);
  }
  anims.push((t) => orbs.forEach((o, i) => { if (!o.visible) return; o.rotation.y = t * 1.6 + i; o.position.y = o.userData.y + Math.sin(t * 2 + i) * 0.18; }));

  return { anims, districts, orbs, hq: hqNode, sky, stars, land, hqBeamMat };
}

/* Karakter */
export function buildPlayer() {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const cream = m(PAL.cream), ink = m(PAL.ink);
  body.add(mesh(new THREE.CapsuleGeometry(0.42, 0.5, 4, 10), cream, 0, 0.95, 0));
  const head = mesh(new THREE.SphereGeometry(0.46, 14, 10), cream, 0, 1.85, 0); body.add(head);
  const visor = box(0.62, 0.26, 0.36, new THREE.MeshStandardMaterial({ color: 0x0b161a, emissive: ACCENT, emissiveIntensity: 0.9, flatShading: true }), 0, 1.88, 0.3); body.add(visor);
  body.add(box(0.5, 0.7, 0.28, ink, 0, 1.0, -0.42), cyl(0.03, 0.03, 0.6, cream, 0.16, 1.55, -0.45, 5), mesh(new THREE.SphereGeometry(0.08, 8, 6), glow(ACCENT, 1.6), 0.16, 1.9, -0.45));
  const legL = box(0.2, 0.38, 0.28, ink, -0.2, 0.2, 0.02), legR = box(0.2, 0.38, 0.28, ink, 0.2, 0.2, 0.02); body.add(legL, legR);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.04; g.add(sh);
  body.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group: g, body, legL, legR, shadow: sh };
}
