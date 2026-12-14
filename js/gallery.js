// 강보현 KANG BOHYUN — 실시간 3D 전시실 (three.js)
// 네 개의 방: 등록·단독 작업 → 플랫폼 연작 → 빨강 → 설치. 반사 바닥, 자동 산책, 설치 네 점의 입체 모형.
import * as THREE from 'three';
import { Reflector } from './vendor/addons/Reflector.js';

const $ = s => document.getElementById(s);
const ROOT = document.documentElement.dataset.root || '';
const EN = document.documentElement.lang === 'en';
const T = (ko, en) => EN ? en : ko;
const tx = (o, k) => EN && o[k + '_en'] ? o[k + '_en'] : o[k];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LOW = innerWidth < 760 || matchMedia('(pointer:coarse)').matches;
const cv = $('gc'), wrap = $('g3');

const W = 9, H = 4.2, RL = 11, NR = 4, START = 2.2, ZEND = -NR * RL;
const DOORS = [0, 0, 2.6];            // 칸막이(방 1|2, 2|3, 3|4)의 문 위치(x)
const ROOMS = [['01', '저작권 등록 · 단독 작업', 'Registered · single works', '2023.12 – 2024'], ['02', '플랫폼 연작', 'Platform series', '2023.9 – 11'], ['03', '빨강', 'Red', '2024.2 – 9'], ['04', '설치 네 점', 'Four installations', '2024 → 2026.11']];

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !LOW, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1.25 : 1.6));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.Fog(0x050505, 9, 30);
const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 90);
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
manager.onProgress = (u, a, b) => { $('gpct').textContent = Math.round(a / b * 100) + '%'; };
manager.onLoad = () => { const l = $('gload'); if (!l) return; l.style.transition = 'opacity .8s'; l.style.opacity = 0; setTimeout(() => l.remove(), 900); if (!touched) startTour(1800); };

/* ── 빛 */
scene.add(new THREE.HemisphereLight(0xf2ece2, 0x0b0a09, 0.5));
for (let k = 0; k < NR; k++) { const l = new THREE.PointLight(0xfff0dc, 5, 13, 1.7); l.position.set(0, H - .4, -k * RL - RL / 2); scene.add(l); }
const redL = new THREE.PointLight(0xe0281c, 10, 14, 1.5); redL.position.set(-1.2, 2.4, -3 * RL + 3); scene.add(redL);

/* ── 캔버스 텍스처 */
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const noiseFill = (g, w, h, base, amp) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * amp; p[i] += n; p[i + 1] += n; p[i + 2] += n; } g.putImageData(d, 0, 0); };
const pool = canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,244,226,.55)'); r.addColorStop(.5, 'rgba(255,240,220,.15)'); r.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const wash = canvasTex(256, 512, (g, w, h) => { const r = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h * .95); r.addColorStop(0, 'rgba(255,244,228,.4)'); r.addColorStop(.55, 'rgba(255,240,222,.1)'); r.addColorStop(1, 'rgba(255,240,222,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const concreteTex = rep => canvasTex(512, 512, (g, w, h) => { noiseFill(g, w, h, '#7a7672', 26); g.globalAlpha = .05; for (let i = 0; i < 60; i++) { g.fillStyle = Math.random() > .5 ? '#000' : '#fff'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 60, 0, 7); g.fill(); } }, rep);
const brickTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, w, h); const bw = 64, bh = 22; for (let r = 0; r * bh < h; r++) for (let c = -1; c * bw < w; c++) { const x = c * bw + (r % 2 ? bw / 2 : 0); g.fillStyle = `hsl(${8 + Math.random() * 10},${45 + Math.random() * 15}%,${34 + Math.random() * 14}%)`; g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4); } }, [2, 2]);

/* ── 방 */
const add = (geo, mat, x, y, z, ry = 0, rx = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); parent.add(m); return m; };
const LEN = START + 2 - ZEND, ZC = (START + 2 + ZEND) / 2;
const wallM = new THREE.MeshLambertMaterial({ color: 0x3a3835, map: concreteTex([LEN / 4, 1.4]) });
const partM = new THREE.MeshLambertMaterial({ color: 0x34322f, map: concreteTex([2, 1.4]) });
const floorTex = concreteTex([3, LEN / 2.4]);
if (!LOW) {
  const refl = new Reflector(new THREE.PlaneGeometry(W, LEN), { clipBias: .003, textureWidth: innerWidth * .5, textureHeight: innerHeight * .5, color: 0x7a7570 });
  refl.rotation.x = -Math.PI / 2; refl.position.set(0, 0, ZC); scene.add(refl);
  add(new THREE.PlaneGeometry(W, LEN), new THREE.MeshLambertMaterial({ color: 0x2a2826, map: floorTex, transparent: true, opacity: .8 }), 0, .003, ZC, 0, -Math.PI / 2);
} else add(new THREE.PlaneGeometry(W, LEN), new THREE.MeshLambertMaterial({ color: 0x2a2826, map: floorTex }), 0, 0, ZC, 0, -Math.PI / 2);
add(new THREE.PlaneGeometry(W, LEN), new THREE.MeshLambertMaterial({ color: 0x0b0b0b }), 0, H, ZC, 0, Math.PI / 2);
add(new THREE.PlaneGeometry(LEN, H), wallM, -W / 2, H / 2, ZC, Math.PI / 2);
add(new THREE.PlaneGeometry(LEN, H), wallM, W / 2, H / 2, ZC, -Math.PI / 2);
add(new THREE.PlaneGeometry(W, H), partM, 0, H / 2, ZEND);
const entry = add(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0x9a948b }), 0, H / 2, START + 2, Math.PI);
const stripM = new THREE.MeshBasicMaterial({ color: 0xf6f0e6 });
for (const x of [-2.2, 2.2]) add(new THREE.BoxGeometry(.05, .02, LEN - 1), stripM, x, H - .02, ZC);
const roomLabel = r => canvasTex(1024, 160, g => { g.fillStyle = '#e9e4da'; g.font = '800 64px Archivo, "Noto Sans KR", sans-serif'; g.fillText(r[0], 0, 92); g.font = '700 58px "Noto Sans KR", sans-serif'; g.fillText(T(r[1], r[2]), 120, 92); g.fillStyle = '#e0281c'; g.font = '500 34px "IBM Plex Mono", monospace'; g.fillText(r[3], 120, 145); });
// 칸막이와 문
const DW = 3, DH = 3.1;
function buildPartitions() {
  DOORS.forEach((dx, i) => {
    const z = -(i + 1) * RL, lw = dx - DW / 2 + W / 2, rw = W / 2 - (dx + DW / 2);
    [1, -1].forEach(face => {
      const zz = z + face * .12, ry = face > 0 ? 0 : Math.PI;
      if (lw > 0) add(new THREE.PlaneGeometry(lw, H), partM, -W / 2 + lw / 2, H / 2, zz, ry);
      if (rw > 0) add(new THREE.PlaneGeometry(rw, H), partM, W / 2 - rw / 2, H / 2, zz, ry);
      add(new THREE.PlaneGeometry(DW, H - DH), partM, dx, DH + (H - DH) / 2, zz, ry);
    });
    add(new THREE.PlaneGeometry(3.6, .56), new THREE.MeshBasicMaterial({ map: roomLabel(ROOMS[i + 1]), transparent: true }), dx, DH + .5, z + .14);
  });
}

/* ── 작품 */
const works = [], hits = [], sways = [];
const frameOf = (w, h, parent) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w + .08, h + .08, .05), new THREE.MeshLambertMaterial({ color: 0x0d0d0d })); f.position.z = -.03; parent.add(f); };
function wrapText(g, s, x, y, max, lh, lines) { const words = String(s).split(' '); let line = '', n = 0; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > max && line) { g.fillText(line, x, y); y += lh; line = wd; if (++n >= lines - 1) break; } else line = t; } g.fillText(line, x, y); }
const plaque = info => new THREE.Mesh(new THREE.PlaneGeometry(.42, .21), new THREE.MeshBasicMaterial({ color: 0xb8b2a8, map: canvasTex(512, 256, (g, cw, ch) => { g.fillStyle = '#e9e4da'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#b3140f'; g.fillRect(0, 0, 8, ch); g.fillStyle = '#111'; g.font = '700 38px "Noto Sans KR", sans-serif'; wrapText(g, tx(info, 't'), 34, 70, cw - 60, 46, 2); g.fillStyle = '#555'; g.font = '400 24px "IBM Plex Mono", monospace'; g.fillText(tx(info, 'd') || info.d || '', 34, ch - 38); }) }));
function videoTex(srcv) {
  const v = document.createElement('video'); v.src = ROOT + srcv; v.muted = true; v.loop = true; v.playsInline = true; v.crossOrigin = 'anonymous'; v.preload = 'auto';
  v.play().catch(() => addEventListener('pointerdown', () => v.play().catch(() => {}), { once: true }));
  const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const lookYaw = (sx, sz, tx_, tz) => Math.atan2(-(tx_ - sx), -(tz - sz));
function register(info, obj, stand, target) { obj.traverse(o => { if (o.isMesh) { o.userData.i = works.length; hits.push(o); } }); works.push({ info, stand: new THREE.Vector3(stand[0], 1.62, stand[1]), yaw: lookYaw(stand[0], stand[1], target[0], target[1]) }); }
function hang(info, x, z, ry, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, opts.y || 1.72, z); g.rotation.y = ry; scene.add(g);
  const maxH = opts.maxH || 1.7, maxW = opts.maxW || 2.5;
  const tex = info.v ? videoTex(info.v) : loader.load(ROOT + info.f, t => { t.colorSpace = THREE.SRGBColorSpace; size(t.image.width, t.image.height); });
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); g.add(mesh);
  const fr = new THREE.Group(); g.add(fr); const pq = plaque(info); g.add(pq);
  function size(iw, ih) { let h = maxH, w = h * iw / ih; if (w > maxW) { w = maxW; h = w * ih / iw; } mesh.scale.set(w, h, 1); fr.clear(); frameOf(w, h, fr); pq.position.set(w / 2 + .36, -h / 2 + .2, .01); }
  if (info.v) { const v = tex.image; v.addEventListener('loadedmetadata', () => size(v.videoWidth || 1, v.videoHeight || 1)); size(opts.vw || 1, opts.vh || 1); }
  const wsh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.4), new THREE.MeshBasicMaterial({ map: wash, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); wsh.position.set(0, H - g.position.y - 1.7, -.01); g.add(wsh);
  const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
  add(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), x + n.x * 1.3, .006, z + n.z * 1.3, 0, -Math.PI / 2);
  register(info, mesh, [x + n.x * 2.6, z + n.z * 2.6], [x, z]);
}
const L = -W / 2 + .02, R = W / 2 - .02, RY_L = Math.PI / 2, RY_R = -Math.PI / 2;
const zr = (k, off) => -k * RL - off;

/* ── 설치 네 점의 입체 모형 */
const lam = c => new THREE.MeshLambertMaterial({ color: c });
function stakeModel(info, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; scene.add(g);
  add(new THREE.BoxGeometry(1.25, 1.75, .55), new THREE.MeshLambertMaterial({ color: 0xb9b4ac, map: concreteTex([1, 1]) }), 0, .875, 0, 0, 0, g);
  const rust = lam(0x6b3a1e), thread = lam(0xb3140f), gold = new THREE.MeshPhongMaterial({ color: 0xc9a03a, shininess: 90, specular: 0xffe7a0 });
  const paper = new THREE.MeshLambertMaterial({ map: canvasTex(64, 96, (q, w, h) => { q.fillStyle = '#efe6d2'; q.fillRect(0, 0, w, h); q.fillStyle = '#3a332a'; for (let y = 8; y < h - 4; y += 5) q.fillRect(5, y, 6 + Math.random() * (w - 16), 2); }), side: THREE.DoubleSide });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const px = -.42 + c * .28, py = .45 + r * .36;
    add(new THREE.CylinderGeometry(.012, .03, .34, 6), rust, px, py, .38, 0, Math.PI / 2 - .25, g);
    const sw = new THREE.Group(); sw.position.set(px, py + .02, .52); g.add(sw); sways.push([sw, Math.random() * 6]);
    add(new THREE.CylinderGeometry(.003, .003, .16, 4), thread, 0, -.08, 0, 0, 0, sw);
    add(new THREE.SphereGeometry(.024, 12, 8), gold, 0, -.17, 0, 0, 0, sw);
    add(new THREE.PlaneGeometry(.07, .1), paper, .05, -.13, .01, (Math.random() - .5) * .6, 0, sw);
  }
  register(info, g, [x + 2.4, z], [x, z]);
}
function shamanModel(info, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const mat = canvasTex(512, 512, (q, w, h) => { noiseFill(q, w, h, '#b9a884', 30); for (let i = 0; i < 60; i++) { q.fillStyle = ['#b3140f', '#1e4fd1', '#f2c218', '#e0281c', '#2c9a4b'][i % 5]; q.globalAlpha = .55; q.beginPath(); q.arc(w / 2 + (Math.random() - .5) * w * .8, h / 2 + (Math.random() - .5) * h * .8, 4 + Math.random() * 26, 0, 7); q.fill(); } });
  add(new THREE.CylinderGeometry(1.5, 1.5, .02, 48), new THREE.MeshLambertMaterial({ map: mat }), 0, .011, 0, 0, 0, g);
  [0, 2.1, 4.2].forEach(a => add(new THREE.BoxGeometry(.36, .62, .34), lam(0x161514), Math.sin(a) * 1.85, .31, Math.cos(a) * 1.85, a, 0, g));
  add(new THREE.CylinderGeometry(.03, .03, 1.2, 8), lam(0x222222), 0, .6, -1.85, 0, 0, g);
  const mon = loader.load(ROOT + 'img/shv3_18.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; });
  add(new THREE.BoxGeometry(1.05, .62, .05), lam(0x0e0e0e), 0, 1.45, -1.87, 0, 0, g);
  add(new THREE.PlaneGeometry(.98, .56), new THREE.MeshBasicMaterial({ map: mon, toneMapped: false }), 0, 1.45, -1.84, 0, 0, g);
  const vinyl = new THREE.MeshPhongMaterial({ color: 0xff2a1a, transparent: true, opacity: .75, shininess: 120 });
  [[-.5, .4], [.4, -.3], [.1, .6]].forEach(([vx, vz], i) => { const b = add(new THREE.SphereGeometry(.16, 16, 12), vinyl, vx, 2.1 + i * .15, vz, 0, 0, g); b.scale.y = 1.4; sways.push([b, i * 2]); add(new THREE.CylinderGeometry(.004, .004, H - 2.3, 4), lam(0x999999), vx, 2.3 + i * .15 + (H - 2.3) / 2, vz, 0, 0, g); });
  register(info, g, [x + 2.2, z + 2.2], [x, z]);
}
function buttModel(info, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; scene.add(g);
  add(new THREE.BoxGeometry(2.4, 1.2, .3), new THREE.MeshLambertMaterial({ map: brickTex }), 0, .6, 0, 0, 0, g);
  const por = loader.load(ROOT + 'img/butt_portrait.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; });
  add(new THREE.BoxGeometry(.62, .8, .06), new THREE.MeshPhongMaterial({ color: 0xc9a03a, shininess: 60 }), 0, 1.65, -.2, 0, 0, g);
  add(new THREE.PlaneGeometry(.5, .68), new THREE.MeshBasicMaterial({ map: por, toneMapped: false }), 0, 1.65, -.165, 0, 0, g);
  const denim = lam(0x3f5f93);
  [-.13, .13].forEach(sx => { add(new THREE.SphereGeometry(.17, 20, 14), denim, sx, 1.1, .3, 0, 0, g); add(new THREE.CylinderGeometry(.09, .07, .95, 12), denim, sx, .55, .33, 0, 0, g); add(new THREE.BoxGeometry(.12, .09, .26), lam(0xeeeeee), sx, .05, .38, 0, 0, g); });
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(.12, .05, .06), lam(0x9a4a32), (Math.random() - .5) * 1.4, .025, .35 + Math.random() * .4, Math.random() * 3, 0, g);
  register(info, g, [x - 2.6, z], [x, z]);
}
function archModel(info, x, z) {
  const g = new THREE.Group(); g.position.set(x, 1.9, z + .08); scene.add(g);
  add(new THREE.BoxGeometry(1, 1, .14), new THREE.MeshPhongMaterial({ color: 0xb3140f, shininess: 30 }), 0, 0, 0, 0, 0, g);
  const rib = new THREE.MeshPhongMaterial({ color: 0xff3b2f, shininess: 80 });
  add(new THREE.BoxGeometry(.08, 1.01, .16), rib, 0, 0, 0, 0, 0, g); add(new THREE.BoxGeometry(1.01, .08, .16), rib, 0, 0, 0, 0, 0, g);
  const bow = new THREE.TorusGeometry(.11, .028, 8, 24);
  add(bow, rib, -.11, .07, .09, 0, 0, g).scale.set(1, .6, 1); add(bow, rib, .11, .07, .09, 0, 0, g).scale.set(1, .6, 1);
  add(new THREE.PlaneGeometry(3.2, 3.4), new THREE.MeshBasicMaterial({ map: wash, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, H - 1.9 - 1.7, -.07, 0, 0, g);
  const pq = plaque(info); pq.position.set(.86, -.4, 0); g.add(pq);
  register(info, g, [x, z + 3.2], [x, z]);
}

/* ── 이동과 시점 */
let yaw = 0, pitch = -.02, tYaw = 0, tPitch = -.02;
const pos = new THREE.Vector3(0, 1.62, START), vel = new THREE.Vector3();
let tween = null, focus = -1, tour = null, touched = false;
const clampPos = () => {
  pos.x = THREE.MathUtils.clamp(pos.x, -W / 2 + .6, W / 2 - .6); pos.z = THREE.MathUtils.clamp(pos.z, ZEND + 1.2, START + 1.5);
  DOORS.forEach((dx, i) => { const z = -(i + 1) * RL; if (Math.abs(pos.z - z) < .45) pos.x = THREE.MathUtils.clamp(pos.x, dx - DW / 2 + .4, dx + DW / 2 - .4); });
};
function goTo(i, fromTour) {
  if (!fromTour) { stopTour(); touched = true; }
  const w = works[(i + works.length) % works.length]; focus = works.indexOf(w); show(focus);
  let dy = w.yaw - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  if (RM) { pos.copy(w.stand); yaw = tYaw = yaw + dy; pitch = tPitch = 0; return; }
  const via = [];   // 칸막이를 지날 때는 문을 거친다
  DOORS.forEach((dx, k) => { const z = -(k + 1) * RL; if ((pos.z - z) * (w.stand.z - z) < 0) via.push(new THREE.Vector3(dx, 1.62, z)); });
  if (pos.z < w.stand.z) via.reverse();
  const curve = new THREE.CatmullRomCurve3([pos.clone(), ...via, w.stand.clone()], false, 'centripetal');
  tween = { t: 0, d: Math.min(5, 1 + curve.getLength() * .16), curve, y0: yaw, y1: yaw + dy, q0: pitch };
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function startTour(delay = 0) { if (RM || tour) return; tour = { i: focus < 0 ? 0 : focus + 1, wait: delay / 1000 }; $('gTour').setAttribute('aria-pressed', 'true'); $('gTour').textContent = T('자동 산책 멈추기', 'Stop the walk'); }
function stopTour() { touched = true; if (!tour) return; tour = null; const b = $('gTour'); b.setAttribute('aria-pressed', 'false'); b.textContent = T('자동 산책', 'Auto walk'); }

const keys = {};
addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = 1; tween = null; stopTour(); if (k.startsWith('arrow')) e.preventDefault(); } });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
cv.addEventListener('wheel', e => { e.preventDefault(); tween = null; stopTour(); const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); vel.addScaledVector(f, -e.deltaY * .0022); }, { passive: false });
let drag = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved > 6) { tween = null; stopTour(); tYaw += dx * .0042; tPitch = THREE.MathUtils.clamp(tPitch + dy * .003, -.5, .42); } }
  else cv.style.cursor = pick(e) >= 0 ? 'pointer' : 'grab';
});
cv.addEventListener('pointerup', e => { if (drag && drag.moved <= 6) { const i = pick(e); if (i >= 0) goTo(i); else stopTour(); } drag = null; });
function pick(e) { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hits, false)[0]; return h && h.distance < 16 ? h.object.userData.i : -1; }
$('gNext').addEventListener('click', () => goTo(focus + 1));
$('gPrev').addEventListener('click', () => goTo(focus < 0 ? works.length - 1 : focus - 1));
$('gTour').addEventListener('click', () => tour ? stopTour() : startTour(0));

/* ── 정보 패널 */
let shown = -2;
function show(i) {
  if (i === shown) return; shown = i;
  if (i < 0) { $('giK').textContent = T('입구', 'Entrance'); $('giT').textContent = T(`방 네 개, 작품 ${works.length}점`, `Four rooms, ${works.length} works`); $('giP').textContent = T('등록과 단독 작업, 플랫폼 연작, 빨강, 그리고 설치. 작품을 누르면 그 앞으로 간다.', 'Registered and single works, the platform series, red, and the installations. Click a work to stand before it.'); $('giA').textContent = ''; $('giA').removeAttribute('href'); return; }
  const w = works[i].info;
  $('giK').textContent = `${i + 1} / ${works.length} · ${tx(w, 'd') || w.d}`;
  $('giT').textContent = tx(w, 't'); $('giP').textContent = tx(w, 'p') || '';
  const link = w.href || (w.case ? `${w.case}.html${w.k === 'inst' ? '#' + w.id : ''}` : 'works.html');
  $('giA').href = link; $('giA').textContent = w.case || w.href ? T('케이스 보기 →', 'Read the case →') : T('작업 목록 →', 'All works →');
}
function nearest() {
  let best = -1, bs = 1e9; const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  works.forEach((w, i) => { const t = new THREE.Vector3(w.stand.x - Math.sin(w.yaw) * 2.5, 1.6, w.stand.z - Math.cos(w.yaw) * 2.5); const d = t.sub(pos); const dist = d.length(); d.normalize(); const dot = d.x * f.x + d.z * f.z; if (dist < 8.5 && dot > .55) { const s = dist * (1.6 - dot); if (s < bs) { bs = s; best = i; } } });
  return best;
}

/* ── 그리기 */
function resize() { const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
const clock = new THREE.Clock(); let fc = 0, running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });
function loop() {
  if (!running) return; requestAnimationFrame(loop);
  const raw = clock.getDelta(), dt = Math.min(raw, .05), now = performance.now() / 1000;
  if (tween) {
    tween.t += Math.min(raw, .2) / tween.d; const k = ease(Math.min(1, tween.t));
    pos.copy(tween.curve.getPoint(k)); yaw = tYaw = tween.y0 + (tween.y1 - tween.y0) * k; pitch = tPitch = tween.q0 * (1 - k);
    if (tween.t >= 1) { tween = null; if (tour) tour.wait = 3.2; }
  } else {
    if (tour) { tour.wait -= Math.min(raw, .2); if (tour.wait <= 0) { const i = tour.i % works.length; tour.i = i + 1; tour.wait = 99; goTo(i, true); } }
    const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), sp = 5.5 * dt;
    if (keys.w || keys.arrowup) vel.addScaledVector(f, sp); if (keys.s || keys.arrowdown) vel.addScaledVector(f, -sp);
    if (keys.a) vel.addScaledVector(r, -sp); if (keys.d) vel.addScaledVector(r, sp);
    if (keys.arrowleft) tYaw += 1.8 * dt; if (keys.arrowright) tYaw -= 1.8 * dt;
    pos.add(vel.clone().multiplyScalar(dt * 6)); vel.multiplyScalar(Math.pow(.02, dt)); clampPos();
    yaw += (tYaw - yaw) * Math.min(1, dt * 10); pitch += (tPitch - pitch) * Math.min(1, dt * 10);
    if (++fc % 8 === 0 && !tour) { const n = nearest(); if (n !== focus) { focus = n; show(n); } }
  }
  sways.forEach(([o, ph]) => { o.rotation.z = Math.sin(now * 1.6 + ph) * .07; o.rotation.x = Math.cos(now * 1.1 + ph) * .04; });
  cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, 'YXZ');
  redL.intensity = 9 + Math.sin(now * 1.1) * 1.6;
  renderer.render(scene, cam);
}

/* ── 시작 */
(async () => {
  resize();
  try { await Promise.race([Promise.all([document.fonts.load('700 40px "Noto Sans KR"'), document.fonts.load('800 100px Archivo'), document.fonts.load('300 40px "Noto Serif KR"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  buildPartitions();
  const [D, PL] = await Promise.all([fetch(ROOT + 'data/works.json').then(r => r.json()), fetch(ROOT + 'data/platform.json').then(r => r.json())]);
  const by = Object.fromEntries([...D.works, ...D.inst].map(w => [w.id, w]));
  const pl = Object.fromEntries(PL.map(p => [p.k, { ...p, t: `${p.t} — ${p.w}`, p: tx(p, 'note'), p_en: '', t_en: '', href: 'platform.html#' + p.k }]));
  // 방 1: 저작권 등록 · 단독 작업
  hang(by.fu, L, zr(0, 2), RY_L); hang(by.gen, R, zr(0, 2), RY_R); hang(by.cat, L, zr(0, 5.5), RY_L); hang(by.fam, R, zr(0, 5.5), RY_R); hang(by.kk, L, zr(0, 9), RY_L); hang(by.circle, R, zr(0, 9), RY_R);
  // 방 2: 플랫폼 연작
  hang(pl.instagram, L, zr(1, 2), RY_L); hang(pl.youtube, R, zr(1, 2), RY_R); hang(pl.chatgpt, L, zr(1, 5.5), RY_L); hang(pl.opensea1, R, zr(1, 5.5), RY_R); hang(by.joker, L, zr(1, 9), RY_L); hang(by.venus, R, zr(1, 9), RY_R);
  // 방 3: 빨강
  hang(by.inter, L, zr(2, 4), RY_L); hang(by.redp, R, zr(2, 4), RY_R);
  hang({ ...by.red, v: 'vid/red_canvas.mp4' }, -1.3, -3 * RL + .14, 0, { maxH: 2.7, maxW: 2.7, y: 1.85, vw: 1, vh: 1 });
  // 방 4: 설치 네 점
  stakeModel(by.stake, -W / 2 + .9, zr(3, 3)); shamanModel(by.shaman, -.4, zr(3, 5.2)); buttModel(by.butt, W / 2 - 1.1, zr(3, 7.4));
  hang({ ...by.shaman, v: 'vid/shaman.mp4' }, L, zr(3, 9.3), RY_L, { maxW: 2.4, vw: 16, vh: 9 });
  archModel(by.arch, 0, ZEND);
  // 입구의 벽과 첫 방의 이름
  entry.material.map = canvasTex(1600, 1050, (g, w, h) => {
    g.fillStyle = '#2c2a28'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9e4da'; g.font = '800 170px Archivo, sans-serif'; g.textAlign = 'center'; try { g.fontStretch = 'condensed'; } catch (e) {}
    g.fillText('KANG BOHYUN', w / 2, 470); g.fillStyle = '#e0281c'; g.fillRect(w / 2 - 40, 530, 80, 6);
    g.fillStyle = '#cfc9bd'; g.font = '300 52px "Noto Serif KR", serif'; g.fillText(T('의미는 이미지에 있지 않다.', 'Meaning is not in the image.'), w / 2, 660);
    g.font = '400 30px "IBM Plex Mono", monospace'; g.fillStyle = '#8b857b'; g.fillText('2023 — 2026', w / 2, 760);
  }); entry.material.needsUpdate = true;
  add(new THREE.PlaneGeometry(3.6, .56), new THREE.MeshBasicMaterial({ map: roomLabel(ROOMS[0]), transparent: true }), 0, H - .45, -.6);
  add(new THREE.PlaneGeometry(.03, LEN - 4), new THREE.MeshBasicMaterial({ color: 0xb3140f, transparent: true, opacity: .55 }), 0, .008, ZC - 1, 0, -Math.PI / 2);
  show(-1); loop();
})();
