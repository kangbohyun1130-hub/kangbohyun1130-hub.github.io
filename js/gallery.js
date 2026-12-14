// 강보현 KANG BOHYUN — 실시간 3D 전시실 (three.js)
import * as THREE from 'three';

const $ = s => document.getElementById(s);
const ROOT = document.documentElement.dataset.root || '';
const EN = document.documentElement.lang === 'en';
const T = (ko, en) => EN ? en : ko;
const tx = (o, k) => EN && o[k + '_en'] ? o[k + '_en'] : o[k];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('gc'), wrap = $('g3');

const ORDER = [['fu', 'gen'], ['cat', 'fam'], ['kk', 'circle'], ['yt', 'joker'], ['venus', 'inter'], ['redp', 'arch'], ['stake', 'shaman'], ['butt', null]];
const GAP = 4.6, W = 6.4, H = 4.2, EYE = 1.62, START = 3.2;
const LEN = ORDER.length * GAP + 6;
const ZEND = -LEN;

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.Fog(0x050505, 7, 34);
const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 80);
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
manager.onProgress = (u, a, b) => { $('gpct').textContent = Math.round(a / b * 100) + '%'; };
manager.onLoad = () => { $('gload').style.transition = 'opacity .8s'; $('gload').style.opacity = 0; setTimeout(() => $('gload').remove(), 900); };

/* ── 빛 */
scene.add(new THREE.HemisphereLight(0xf2ece2, 0x0b0a09, 0.55));
const redL = new THREE.PointLight(0xe0281c, 9, 16, 1.6); redL.position.set(0, 2.6, ZEND + 3); scene.add(redL);

/* ── 캔버스 텍스처 도우미 */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const pool = canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,244,226,.55)'); r.addColorStop(.5, 'rgba(255,240,220,.16)'); r.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const wash = canvasTex(256, 512, (g, w, h) => { const r = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h * .95); r.addColorStop(0, 'rgba(255,244,228,.42)'); r.addColorStop(.55, 'rgba(255,240,222,.12)'); r.addColorStop(1, 'rgba(255,240,222,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const concrete = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#7a7672'; g.fillRect(0, 0, w, h); const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * 26; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  g.putImageData(d, 0, 0); g.globalAlpha = .05; for (let i = 0; i < 60; i++) { g.fillStyle = Math.random() > .5 ? '#000' : '#fff'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 60, 0, 7); g.fill(); }
});
concrete.wrapS = concrete.wrapT = THREE.RepeatWrapping;

/* ── 방 */
const add = (geo, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m); return m; };
const fTex = concrete.clone(); fTex.repeat.set(3, LEN / 2.2); fTex.needsUpdate = true;
const wTex = concrete.clone(); wTex.repeat.set(LEN / 4, 1.4); wTex.needsUpdate = true;
const floorM = new THREE.MeshLambertMaterial({ color: 0x2a2826, map: fTex });
const wallM = new THREE.MeshLambertMaterial({ color: 0x3a3835, map: wTex });
const endM = new THREE.MeshLambertMaterial({ color: 0x2c2a28, map: concrete });
add(new THREE.PlaneGeometry(W, LEN + 8), floorM, 0, 0, (ZEND + START + 4) / 2 - 2, 0, -Math.PI / 2);
add(new THREE.PlaneGeometry(W, LEN + 8), new THREE.MeshLambertMaterial({ color: 0x0b0b0b }), 0, H, (ZEND + START + 4) / 2 - 2, 0, Math.PI / 2);
add(new THREE.PlaneGeometry(LEN + 8, H), wallM, -W / 2, H / 2, (ZEND + START + 4) / 2 - 2, Math.PI / 2);
add(new THREE.PlaneGeometry(LEN + 8, H), wallM, W / 2, H / 2, (ZEND + START + 4) / 2 - 2, -Math.PI / 2);
add(new THREE.PlaneGeometry(W, H), endM, 0, H / 2, ZEND);
// 천장의 빛줄기
const stripM = new THREE.MeshBasicMaterial({ color: 0xf6f0e6 });
for (const x of [-1.7, 1.7]) add(new THREE.BoxGeometry(0.05, 0.02, LEN + 4), stripM, x, H - 0.02, (ZEND + START) / 2);
// 바닥선
const baseM = new THREE.MeshBasicMaterial({ color: 0x141312 });
for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.1, LEN + 8), baseM, s * (W / 2 - 0.011), 0.05, (ZEND + START + 4) / 2 - 2);

/* ── 입구 벽의 글 */
const entry = add(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0x9a948b }), 0, H / 2, START + 4, Math.PI);

/* ── 작품 */
const works = [], hits = [];
function frame(mesh, w, h, parent) {
  const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.05), new THREE.MeshLambertMaterial({ color: 0x0d0d0d }));
  f.position.z = -0.03; parent.add(f);
}
function plaque(w, info) {
  const t = canvasTex(512, 256, (g, cw, ch) => {
    g.fillStyle = '#e9e4da'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#b3140f'; g.fillRect(0, 0, 8, ch);
    g.fillStyle = '#111'; g.font = '700 40px "Noto Sans KR", sans-serif'; wrapText(g, tx(info, 't'), 34, 70, cw - 60, 48, 2);
    g.fillStyle = '#555'; g.font = '400 26px "IBM Plex Mono", monospace'; g.fillText(tx(info, 'd') || info.d, 34, ch - 40);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: t, color: 0xb8b2a8 }));
}
function wrapText(g, s, x, y, max, lh, lines) {
  const words = String(s).split(' '); let line = '', n = 0;
  for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (g.measureText(tst).width > max && line) { g.fillText(line, x, y); y += lh; line = wd; if (++n >= lines - 1) break; } else line = tst; }
  g.fillText(line, x, y);
}
function videoTex(srcv) {
  const v = document.createElement('video'); v.src = ROOT + srcv; v.muted = true; v.loop = true; v.playsInline = true; v.crossOrigin = 'anonymous'; v.preload = 'auto';
  v.play().catch(() => addEventListener('pointerdown', () => v.play().catch(() => {}), { once: true }));
  const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function place(info, side, z) {
  const g = new THREE.Group(); scene.add(g);
  const isEnd = side === 0;
  if (isEnd) { g.position.set(0, 1.85, ZEND + 0.02); }
  else { g.position.set(side * (W / 2 - 0.02), 1.72, z); g.rotation.y = -side * Math.PI / 2; }
  const maxH = isEnd ? 2.6 : 1.7, maxW = isEnd ? 2.6 : 2.5;
  const tex = info.v ? videoTex(info.v) : loader.load(ROOT + info.f, t => { t.colorSpace = THREE.SRGBColorSpace; size(t.image.width, t.image.height); });
  if (!info.v) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  g.add(mesh); mesh.userData.i = works.length; hits.push(mesh);
  const fr = new THREE.Group(); g.add(fr);
  const pq = plaque(0, info); g.add(pq);
  function size(iw, ih) {
    let h = maxH, w = h * iw / ih; if (w > maxW) { w = maxW; h = w * ih / iw; }
    mesh.scale.set(w, h, 1); fr.clear(); frame(mesh, w, h, fr);
    pq.position.set(w / 2 + 0.36, -h / 2 + 0.2, 0.01);
    if (isEnd) pq.position.set(w / 2 + 0.4, -h / 2 + 0.2, 0.01);
  }
  if (info.v) { const v = tex.image; const s = () => size(v.videoWidth || 4, v.videoHeight || 5); v.addEventListener('loadedmetadata', s); size(info.vw || 4, info.vh || 5); }
  // 빛
  const wsh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.4), new THREE.MeshBasicMaterial({ map: wash, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  wsh.position.set(0, H - g.position.y - 1.7, -0.01); g.add(wsh);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  fl.rotation.x = -Math.PI / 2;
  if (isEnd) fl.position.set(0, 0.004, ZEND + 1.4); else fl.position.set(side * (W / 2 - 1.2), 0.004, z);
  scene.add(fl);
  // 감상 위치
  const stand = isEnd ? new THREE.Vector3(0, EYE, ZEND + 4.6) : new THREE.Vector3(side * (W / 2 - 2.6), EYE, z);
  const yaw = isEnd ? 0 : (side < 0 ? Math.PI / 2 : -Math.PI / 2);
  works.push({ info, mesh, g, stand, yaw, side, z: isEnd ? ZEND : z });
}

/* ── 이동과 시점 */
let yaw = 0, pitch = -0.02, tYaw = 0, tPitch = -0.02;
const pos = new THREE.Vector3(0, EYE, START), vel = new THREE.Vector3();
let tween = null, focus = -1;
const clampPos = () => { pos.x = THREE.MathUtils.clamp(pos.x, -W / 2 + 0.7, W / 2 - 0.7); pos.z = THREE.MathUtils.clamp(pos.z, ZEND + 1.4, START + 3.2); };
function goTo(i) {
  const w = works[(i + works.length) % works.length]; focus = works.indexOf(w); show(focus);
  let dy = w.yaw - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  if (RM) { pos.copy(w.stand); yaw = tYaw = yaw + dy; pitch = tPitch = 0; return; }
  tween = { t: 0, d: Math.min(2.4, 0.9 + pos.distanceTo(w.stand) * 0.09), p0: pos.clone(), p1: w.stand.clone(), y0: yaw, y1: yaw + dy, q0: pitch };
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const keys = {};
addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = 1; tween = null; if (k.startsWith('arrow')) e.preventDefault(); } });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
cv.addEventListener('wheel', e => { e.preventDefault(); tween = null; const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); vel.addScaledVector(f, -e.deltaY * 0.0022); }, { passive: false });

let drag = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 6) { tween = null; tYaw += dx * 0.0042; tPitch = THREE.MathUtils.clamp(tPitch + dy * 0.003, -0.5, 0.42); }
  } else { const h = pick(e); cv.style.cursor = h >= 0 ? 'pointer' : 'grab'; }
});
cv.addEventListener('pointerup', e => { if (drag && drag.moved <= 6) { const i = pick(e); if (i >= 0) goTo(i); } drag = null; });
function pick(e) {
  const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hits, false)[0]; return h && h.distance < 16 ? h.object.userData.i : -1;
}
$('gNext').addEventListener('click', () => goTo(focus + 1));
$('gPrev').addEventListener('click', () => goTo(focus < 0 ? works.length - 1 : focus - 1));

/* ── 정보 패널 */
let shown = -2;
function show(i) {
  if (i === shown) return; shown = i;
  if (i < 0) { $('giK').textContent = T('입구', 'Entrance'); $('giT').textContent = T(`작품 ${works.length}점`, `${works.length} works`); $('giP').textContent = T('복도 끝에서 빨강이 쌓이고 있다. 작품을 누르면 그 앞으로 간다.', 'At the end of the corridor, red is accumulating. Click a work to stand before it.'); $('giA').textContent = ''; $('giA').removeAttribute('href'); return; }
  const w = works[i].info;
  $('giK').textContent = `${i + 1} / ${works.length} · ${tx(w, 'd') || w.d}`;
  $('giT').textContent = tx(w, 't');
  $('giP').textContent = tx(w, 'p');
  const link = w.case ? `${w.case}.html${w.k === 'inst' ? '#' + w.id : ''}` : 'works.html';
  $('giA').href = link; $('giA').textContent = w.case ? T('케이스 보기 →', 'Read the case →') : T('작업 목록 →', 'All works →');
}
const tmpV = new THREE.Vector3();
function nearest() {
  let best = -1, bs = 1e9; const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  works.forEach((w, i) => { w.mesh.getWorldPosition(tmpV); const d = tmpV.sub(pos); const dist = d.length(); d.normalize(); const dot = d.x * f.x + d.z * f.z; if (dist < 8.5 && dot > 0.55) { const s = dist * (1.6 - dot); if (s < bs) { bs = s; best = i; } } });
  return best;
}

/* ── 그리기 */
function resize() { const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
const clock = new THREE.Clock(); let fc = 0, running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });
function loop() {
  if (!running) return; requestAnimationFrame(loop);
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05);
  if (tween) {
    tween.t += Math.min(raw, 0.2) / tween.d; const k = ease(Math.min(1, tween.t));
    pos.lerpVectors(tween.p0, tween.p1, k); yaw = tYaw = tween.y0 + (tween.y1 - tween.y0) * k; pitch = tPitch = tween.q0 * (1 - k);
    if (tween.t >= 1) tween = null;
  } else {
    const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const sp = 5.5 * dt;
    if (keys.w || keys.arrowup) vel.addScaledVector(f, sp); if (keys.s || keys.arrowdown) vel.addScaledVector(f, -sp);
    if (keys.a) vel.addScaledVector(r, -sp); if (keys.d) vel.addScaledVector(r, sp);
    if (keys.arrowleft) tYaw += 1.8 * dt; if (keys.arrowright) tYaw -= 1.8 * dt;
    pos.add(vel.clone().multiplyScalar(dt * 6)); vel.multiplyScalar(Math.pow(0.02, dt)); clampPos();
    yaw += (tYaw - yaw) * Math.min(1, dt * 10); pitch += (tPitch - pitch) * Math.min(1, dt * 10);
    if (++fc % 8 === 0) { const n = nearest(); if (n !== focus) { focus = n; show(n); } }
  }
  cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, 'YXZ');
  redL.intensity = 8 + Math.sin(performance.now() / 900) * 1.5;
  renderer.render(scene, cam);
}

/* ── 시작 */
(async () => {
  resize();
  try { await Promise.race([Promise.all([document.fonts.load('700 40px "Noto Sans KR"'), document.fonts.load('800 100px Archivo'), document.fonts.load('300 40px "Noto Serif KR"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  const D = await fetch(ROOT + 'data/works.json').then(r => r.json());
  const all = [...D.works, ...D.inst], by = Object.fromEntries(all.map(w => [w.id, w]));
  by.stake.vw = 640; by.stake.vh = 800;
  ORDER.forEach(([l, r], i) => { const z = START - 3.4 - i * GAP; if (l) place(by[l], -1, z); if (r) place(by[r], 1, z); });
  const red = { ...by.red, v: 'vid/red_canvas.mp4', vw: 1, vh: 1 }; place(red, 0, ZEND);
  // 입구 벽 글
  entry.material.map = canvasTex(1600, 1050, (g, w, h) => {
    g.fillStyle = '#2c2a28'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e9e4da'; g.font = '800 170px Archivo, sans-serif'; g.textAlign = 'center';
    try { g.fontStretch = 'condensed'; } catch (e) {}
    g.fillText('KANG BOHYUN', w / 2, 470);
    g.fillStyle = '#e0281c'; g.fillRect(w / 2 - 40, 530, 80, 6);
    g.fillStyle = '#cfc9bd'; g.font = '300 52px "Noto Serif KR", serif';
    g.fillText(T('의미는 이미지에 있지 않다.', 'Meaning is not in the image.'), w / 2, 660);
    g.font = '400 30px "IBM Plex Mono", monospace'; g.fillStyle = '#8b857b'; g.fillText('2023 — 2026', w / 2, 760);
  });
  entry.material.needsUpdate = true;
  // 바닥의 붉은 선: 빨강을 향해
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.03, LEN - 4), new THREE.MeshBasicMaterial({ color: 0xb3140f, transparent: true, opacity: .55 }));
  line.rotation.x = -Math.PI / 2; line.position.set(0, 0.006, (ZEND + START) / 2 - 1); scene.add(line);
  show(-1); loop();
})();
