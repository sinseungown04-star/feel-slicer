// =====================================================================
// cyber-fx.js — Cyber 모드 전용 3D 효과: "나노 입자 생성"
// 모델을 열 때, 또는 슬라이스 미리보기 / A vs B 비교로 넘어갈 때
// 네온색(테마 색) 형광 입자들이 흩어진 곳에서 치지직 떨며 모여 모델 모양을 이루고,
// 빛나는 스캔 면이 아래에서 위로 올라가며 그 아래부터 실제 개체(모델/미리보기 선)가 드러남.
// app.js는 건드리지 않고 window.__easySlicer(장면·카메라·렌더러·현재 모델)만 씀.
// 다른 UI 모드(iOS/Classic)와 "동작 줄이기" 설정에서는 아무것도 하지 않음.
// =====================================================================
import * as THREE from "three";

const root = document.documentElement;
const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const api = () => window.__easySlicer;
const N = 7000;            // 입자 수
const DUR = 1.55;          // 전체 길이(초)

// ---------- 모델 표면에서 무작위 점 뽑기 (삼각형 넓이 비례) ----------
function samplePoints(object, n) {
  object.updateMatrixWorld(true);
  const tris = [];          // [a, b, c] 월드 좌표
  const areas = [];
  let total = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3();
  object.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const pos = o.geometry.attributes.position, idx = o.geometry.index;
    const count = idx ? idx.count : pos.count;
    const step = Math.max(1, Math.floor(count / 3 / 60000)) * 3;   // 아주 큰 모델은 삼각형을 건너뛰며
    for (let i = 0; i + 2 < count; i += step) {
      const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2;
      a.fromBufferAttribute(pos, ia).applyMatrix4(o.matrixWorld);
      b.fromBufferAttribute(pos, ib).applyMatrix4(o.matrixWorld);
      c.fromBufferAttribute(pos, ic).applyMatrix4(o.matrixWorld);
      const ar = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() / 2;
      if (!(ar > 0)) continue;
      total += ar; areas.push(total); tris.push(a.clone(), b.clone(), c.clone());
    }
  });
  if (!total) return null;
  const out = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const r = Math.random() * total;
    let lo = 0, hi = areas.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (areas[m] < r) lo = m + 1; else hi = m; }
    let u = Math.random(), v = Math.random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const A = tris[lo * 3], B = tris[lo * 3 + 1], C = tris[lo * 3 + 2];
    out[k * 3]     = A.x + (B.x - A.x) * u + (C.x - A.x) * v;
    out[k * 3 + 1] = A.y + (B.y - A.y) * u + (C.y - A.y) * v;
    out[k * 3 + 2] = A.z + (B.z - A.z) * u + (C.z - A.z) * v;
  }
  return out;
}

// ---------- 입자 셰이더 ----------
const VERT = /* glsl */ `
  uniform float uT; uniform float uSize; uniform float uScale; uniform float uFade;
  attribute vec3 aStart; attribute float aDelay; attribute float aSeed;
  varying float vA; varying float vHot;
  float h(float x) { return fract(sin(x) * 43758.5453); }
  void main() {
    float t = clamp((uT - aDelay) / 0.5, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    vec3 p = mix(aStart, position, e);
    float j = (1.0 - e) * 1.6 + 0.25;                         // 날아오는 동안 치지직 떨림
    p += j * vec3(sin(uT * 97.0 + aSeed * 51.0), cos(uT * 83.0 + aSeed * 73.0), sin(uT * 71.0 + aSeed * 37.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float flick = step(0.22, h(floor(uT * 32.0) + aSeed * 91.7));   // 깜빡임 (1/32초 단위)
    vA = step(0.0001, t) * mix(0.25, 1.0, flick) * uFade;
    vHot = 1.0 - e;
    gl_PointSize = clamp(uSize * (1.0 + vHot * 1.4) * uScale / max(1.0, -mv.z), 1.5, 9.0);   // 크기는 모델 크기에 비례 (mm)
  }`;
const FRAG = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uHi;
  varying float vA; varying float vHot;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vA <= 0.0) discard;
    float a = smoothstep(0.5, 0.0, d) * vA;
    vec3 c = mix(uColor, uHi, vHot * 0.75 + smoothstep(0.18, 0.0, d) * 0.5);
    gl_FragColor = vec4(c * a * 1.7, a);
  }`;

// ---------- 효과 하나 (장면 하나에) ----------
function makeFx(scene, pts, box, col, hi) {
  const n = pts.length / 3;
  const size = box.getSize(new THREE.Vector3());
  const R = Math.max(size.x, size.y, size.z, 20);
  const start = new Float32Array(n * 3), delay = new Float32Array(n), seed = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const x = pts[k * 3], y = pts[k * 3 + 1], z = pts[k * 3 + 2];
    const hz = size.z > 0 ? (z - box.min.z) / size.z : 0;
    // 흩어진 시작점: 바깥쪽 아무 방향 + 위로 살짝, 일부는 바닥에서 솟아오름
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), r = R * (0.35 + Math.random() * 0.9);
    const fromFloor = Math.random() < 0.25;
    start[k * 3]     = x + r * Math.sin(ph) * Math.cos(th);
    start[k * 3 + 1] = y + r * Math.sin(ph) * Math.sin(th);
    start[k * 3 + 2] = fromFloor ? box.min.z : z + Math.abs(r * Math.cos(ph)) * 0.6;
    delay[k] = hz * 0.55 + Math.random() * 0.18;                // 아래부터 차례로
    seed[k] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  g.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
  g.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uSize: { value: R * 0.011 }, uScale: { value: 1000 }, uFade: { value: 1 }, uColor: { value: col }, uHi: { value: hi } },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  points.renderOrder = 10;

  // 스캔 면: 모델 바닥 크기보다 조금 큰 네온 사각 테두리 + 옅은 면
  const pad = Math.max(size.x, size.y) * 0.12 + 3;
  const w = size.x + pad * 2, d = size.y + pad * 2;
  const cx = (box.min.x + box.max.x) / 2, cy = (box.min.y + box.max.y) / 2;
  const scan = new THREE.Group();
  const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-w / 2, -d / 2, 0), new THREE.Vector3(w / 2, -d / 2, 0), new THREE.Vector3(w / 2, d / 2, 0), new THREE.Vector3(-w / 2, d / 2, 0)]),
    new THREE.LineBasicMaterial({ color: hi, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({
    color: col, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  scan.add(sheet, ring);
  scan.position.set(cx, cy, box.min.z);
  scan.renderOrder = 11;

  // 외곽 상자 (치지직 깜빡이는 네온 선)
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x + 2, size.y + 2, size.z + 2)),
    new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  frame.position.copy(box.getCenter(new THREE.Vector3()));

  scene.add(points, scan, frame);
  return {
    update(t, scale) {
      mat.uniforms.uT.value = t;
      mat.uniforms.uScale.value = scale;
      mat.uniforms.uFade.value = t < 1.15 ? 1 : Math.max(0, 1 - (t - 1.15) / 0.4);
      const s = THREE.MathUtils.clamp((t - 0.3) / 0.85, 0, 1);
      scan.position.z = box.min.z + size.z * s;
      const on = t > 0.25 && t < 1.25;
      scan.visible = on;
      const fl = Math.random() < 0.18 ? 0.35 : 1;               // 스캔 면 치지직
      ring.material.opacity = fl; sheet.material.opacity = 0.16 * fl;
      frame.material.opacity = t < 1.3 ? (Math.random() < 0.3 ? 0 : 0.55) * Math.min(1, t * 4) : 0;
      return box.min.z - 0.01 + (size.z + 0.02) * s;          // 이 높이까지 실제 개체를 보여 줌
    },
    dispose() {
      scene.remove(points, scan, frame);
      g.dispose(); mat.dispose();
      ring.geometry.dispose(); ring.material.dispose(); sheet.geometry.dispose(); sheet.material.dispose();
      frame.geometry.dispose(); frame.material.dispose();
    },
  };
}

// ---------- 실행 ----------
let running = null;
function play(reason) {
  if (REDUCE || root.dataset.ui !== "cyber") return;
  const A = api();
  if (!A || !A.current || !A.renderer) return;
  if (running) running.stop();

  const cs = getComputedStyle(root);
  const col = new THREE.Color(cs.getPropertyValue("--cy").trim() || "#ff7a1a");
  const hi = new THREE.Color(cs.getPropertyValue("--cy-hi").trim() || "#ffffff");
  const obj = A.current.object;
  const pts = samplePoints(obj, N);
  if (!pts) return;
  const box = new THREE.Box3().setFromObject(obj);

  const comparing = document.body.classList.contains("comparing");
  const ids = comparing ? ["A", "B"] : ["A"];
  const fx = ids.map((id) => makeFx(A.slots[id].scene, id === "A" ? pts : pts.slice(), box, col, hi));

  // 실제 개체(모델 면 + 미리보기 선)는 스캔 높이 아래만 보이게: 잘라내기 평면
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), box.min.z - 1);
  const mats = new Map();
  const grab = (o) => o.traverse((c) => {
    const ms = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
    ms.forEach((m) => { if (!mats.has(m)) { mats.set(m, m.clippingPlanes); m.clippingPlanes = [plane]; } });
  });
  grab(A.current.pivot);
  ids.forEach((id) => grab(A.slots[id].preview.group));
  const prevClip = A.renderer.localClippingEnabled;
  A.renderer.localClippingEnabled = true;

  // 3D 화면 전체가 처음·끝에 치지직
  const canvas = A.renderer.domElement;
  const crackle = () => canvas.animate([{ filter: "none" }, { filter: "brightness(1.8) saturate(1.6)", offset: .2 }, { filter: "none", offset: .4 },
    { filter: "brightness(1.4) contrast(1.3)", offset: .6 }, { filter: "none" }], { duration: 220, easing: "steps(1, end)" });
  crackle();

  const t0 = performance.now();
  let raf = 0, ended = false, crackled = false;
  const stop = () => {
    if (ended) return; ended = true;
    cancelAnimationFrame(raf);
    fx.forEach((f) => f.dispose());
    mats.forEach((prev, m) => { m.clippingPlanes = prev; });
    A.renderer.localClippingEnabled = prevClip;
    if (running && running.stop === stop) running = null;
    root.dataset.cyFx = "";
  };
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    let z = 0;
    // 화면 높이(px) / (2·tan(시야각/2)) → mm 크기를 픽셀로
    const cam = A.camera, hpx = A.renderer.domElement.clientHeight || 700;
    const scale = hpx / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    fx.forEach((f) => { z = f.update(t, scale); });
    plane.constant = z;
    if (!crackled && t > 1.05) { crackled = true; crackle(); }
    if (t >= DUR) { stop(); return; }
    raf = requestAnimationFrame(tick);
  };
  running = { stop, reason };
  root.dataset.cyFx = reason;          // 테스트용 표시
  raf = requestAnimationFrame(tick);
}
window.__cyberFx = { play, get running() { return !!running; } };

// ---------- 언제 실행할지 ----------
// 1) 새 모델이 열렸을 때 (current 객체가 바뀜)
let lastModel = null;
(function watch() {
  const A = api();
  const cur = A && A.current;
  if (cur && cur !== lastModel) {
    lastModel = cur;
    requestAnimationFrame(() => play("model"));   // 모델이 자리 잡은(정렬·카메라 맞춤) 다음 프레임에
  } else if (!cur) lastModel = null;
  requestAnimationFrame(watch);
})();
// 2) 미리보기 / 비교 화면으로 넘어갈 때 (body 클래스)
const modeOf = () => document.body.classList.contains("comparing") ? "compare" : document.body.classList.contains("previewing") ? "preview" : "model";
let lastMode = modeOf();
new MutationObserver(() => {
  const m = modeOf();
  if (m === lastMode) return;
  lastMode = m;
  if (m === "preview" || m === "compare") requestAnimationFrame(() => play(m));
}).observe(document.body, { attributes: true, attributeFilter: ["class"] });
