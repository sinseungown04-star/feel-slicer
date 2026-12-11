// =====================================================================
// motion.js — iOS 느낌 모션 레이어 (UI 버전 1: 애플 강화판)
// 기존 app.js 코드는 건드리지 않고, 화면 변화(보이기/숨기기, 선택 바뀜,
// 접기/펼치기, 탭 전환)를 감지해 스프링 애니메이션만 덧입힌다.
// 이 파일과 motion.css를 빼면 원래 동작 그대로 돌아간다.
// =====================================================================
(function () {
  "use strict";
  const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (REDUCE || !Element.prototype.animate) return;

  // ---------- 스프링 곡선 (감쇠 진동자) → CSS linear() ----------
  // response = 한 번 출렁이는 데 걸리는 시간(초), damping = 1이면 튕김 없음, 작을수록 통통
  function spring(response, damping) {
    const w = (2 * Math.PI) / response, z = damping;
    const x = (t) => {
      if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
      const wd = w * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
    };
    let dur = 0.1;                                   // 오차 0.1% 안으로 멈출 때까지
    while (dur < 3) { if ([0, .02, .04].every((d) => Math.abs(1 - x(dur + d)) < 0.001)) break; dur += 0.01; }
    const n = 40, pts = [];
    for (let i = 0; i <= n; i++) pts.push(i === n ? 1 : +x((dur * i) / n).toFixed(4));
    return { easing: `linear(${pts.join(", ")})`, ms: Math.round(dur * 1000), at: (t) => (t >= dur ? 1 : x(t)) };
  }
  const SPRING = {
    smooth: spring(0.5, 1),       // 화면 전환: 튕김 없이 부드럽게
    snappy: spring(0.42, 0.82),   // 개체 등장: 아주 살짝 넘쳤다 자리잡음 (iOS 기본 느낌)
    bouncy: spring(0.45, 0.68),   // 버튼 놓을 때
    thumb:  spring(0.36, 0.86),   // 세그먼트 선택 표시 이동
  };
  const EXIT = { duration: 170, easing: "cubic-bezier(.4, 0, 1, 1)" };
  const root = document.documentElement.style;
  for (const [k, s] of Object.entries(SPRING)) { root.setProperty(`--m-${k}`, s.easing); root.setProperty(`--m-${k}-ms`, s.ms + "ms"); }
  // UI 모드가 "애플"일 때만 움직임을 켬 (ui-switch.js가 모드를 바꾸면 html.motion 을 켜고 끔)
  window.__motionReady = true;
  if (document.documentElement.dataset.ui !== "retro") document.documentElement.classList.add("motion");
  const on = () => document.documentElement.classList.contains("motion");

  const play = (el, frames, s = SPRING.snappy, extra) =>
    el.animate(frames, { duration: s.ms, easing: s.easing, ...extra });

  // ---------- 1. 나타나기 / 사라지기 ----------
  // 어떤 요소가 어떻게 들어오는지 (translate·scale은 기존 transform과 겹치지 않는 개별 속성)
  const ENTER = [
    ["#panel",                       { translate: ["32px 0", "0 0"] }, "smooth"],
    [".cmp-col.slot-a",              { translate: ["-28px 0", "0 0"] }],
    [".cmp-col.slot-b",              { translate: ["28px 0", "0 0"] }],
    ["#player, #recBar, #recMsg",    { translate: ["0 16px", "0 0"] }],
    ["#toolbar, #modelInfo",         { translate: ["0 -10px", "0 0"] }],
    ["#legend",                      { translate: ["-12px 0", "0 0"] }],
    ["#supportAsk, #sizePanel",      { scale: [0.9, 1] }],
    [".busy",                        { scale: [0.85, 1] }],
    [".auto-result, #result, .adv-note, #slotPick, .mc-simple, .mc-detail, #simpleBox, #detailBox",
                                     { translate: ["0 8px", "0 0"], scale: [0.98, 1] }],
  ];
  // 사라질 때도 애니메이션을 보여줄 떠 있는 창들 (화면 배치에 영향 없는 것만)
  const EXIT_SEL = "#supportAsk, #sizePanel, #toolbar, #recBar, #recMsg, #modelInfo, #legend, #player, .busy, .cmp-col, .dock-hint";

  function enterSpec(el) {
    for (const [sel, f, s] of ENTER) if (el.matches(sel)) return [f, SPRING[s || "snappy"]];
    return null;
  }
  function animateIn(el) {
    if (!on()) return;
    const spec = enterSpec(el);
    if (!spec) return;
    const [f, s] = spec;
    play(el, { opacity: [0, 1], ...f }, s);
    if (el.matches("#panel")) stagger(el.querySelectorAll(":scope > :not([hidden])"), 22);
    if (el.matches(".cmp-col")) stagger(el.children, 60);
  }
  function stagger(list, step) {
    [...list].slice(0, 14).forEach((c, i) =>
      play(c, { opacity: [0, 1], translate: ["0 10px", "0 0"] }, SPRING.snappy, { delay: i * step, fill: "backwards" }));
  }

  // element.hidden = … 을 가로채서: 보일 때 등장 애니메이션, 숨길 때 퇴장 애니메이션 후 실제로 숨김.
  // 퇴장 중에도 el.hidden 을 읽으면 이미 true로 보이게 해서 app.js 로직은 그대로 동작.
  const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "hidden");
  const leaving = new Map();   // el → Animation
  Object.defineProperty(HTMLElement.prototype, "hidden", {
    configurable: true, enumerable: desc.enumerable,
    get() { return leaving.has(this) ? true : desc.get.call(this); },
    set(v) {
      v = !!v;
      if (this.classList.contains("dock-hint")) setLean(this, !v);   // 벽 가까이 → 창이 벽 쪽으로 살짝 기울기
      const wasHidden = desc.get.call(this);
      const out = leaving.get(this);
      if (!v) {
        if (out) { out.cancel(); leaving.delete(this); animateIn(this); return; }   // 사라지던 중 다시 보이기
        desc.set.call(this, false);
        if (wasHidden && this.isConnected) animateIn(this);
        return;
      }
      if (out || wasHidden) { if (!out) desc.set.call(this, true); return; }
      if (on() && this.isConnected && this.matches(EXIT_SEL) && this.getClientRects().length) {
        const a = this.animate({ opacity: [1, 0], scale: [1, 0.96] }, EXIT);
        leaving.set(this, a);
        a.onfinish = () => { if (leaving.get(this) === a) { leaving.delete(this); desc.set.call(this, true); a.cancel(); } };
        return;
      }
      desc.set.call(this, true);
    },
  });

  // ---------- 2. 세그먼트 버튼: 선택 표시가 미끄러지듯 이동 ----------
  const SEG_SEL = ".seg, .mc-seg, .mc-tabs, .tabs, .tb-tools, .sp-unit, .sp-mode, .ui-switch";
  const lastOn = new WeakMap();
  const pendingSegs = new Set();
  function onBtn(seg) { return [...seg.children].find((b) => b.tagName === "BUTTON" && b.classList.contains("on")) || null; }
  function slideThumb(seg, from, to) {
    if (!on()) return;
    const sr = seg.getBoundingClientRect(), fr = from.getBoundingClientRect(), tr = to.getBoundingClientRect();
    if (!sr.width || !fr.width || !tr.width) return;
    const cs = getComputedStyle(to);
    const ghost = document.createElement("div");
    ghost.className = "m-thumb";
    Object.assign(ghost.style, {
      left: tr.left - sr.left - seg.clientLeft + seg.scrollLeft + "px", top: tr.top - sr.top - seg.clientTop + "px",
      width: tr.width + "px", height: tr.height + "px",
      background: cs.backgroundColor, boxShadow: cs.boxShadow, borderRadius: cs.borderRadius,
      border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, boxSizing: "border-box",
    });
    seg.classList.add("m-seg-host");
    if (getComputedStyle(seg).position === "static") seg.classList.add("m-seg-rel");
    seg.prepend(ghost);
    to.classList.add("m-thumbing");
    const a = ghost.animate({
      translate: [`${fr.left - tr.left}px ${fr.top - tr.top}px`, "0 0"],
      width: [fr.width + "px", tr.width + "px"],
    }, { duration: SPRING.thumb.ms, easing: SPRING.thumb.easing });
    const done = () => { ghost.remove(); if (!to.querySelector(".m-thumb")) to.classList.remove("m-thumbing"); };
    a.onfinish = a.oncancel = done;
    // 아주 빠르게 연속 클릭하면 이전 유령은 바로 정리
    for (const g of seg.querySelectorAll(":scope > .m-thumb")) if (g !== ghost) g.remove();
    for (const b of seg.querySelectorAll(":scope > .m-thumbing")) if (b !== to) b.classList.remove("m-thumbing");
  }
  function flushSegs() {
    for (const seg of pendingSegs) {
      const now = onBtn(seg), before = lastOn.get(seg);
      lastOn.set(seg, now);
      const swiped = seg.classList.contains("swiping") || performance.now() - (seg._mSwipe || -1e9) < 250;  // 밀어서 고른 경우는 이미 따라왔음
      if (now && before && now !== before && before.isConnected && !swiped) slideThumb(seg, before, now);
    }
    pendingSegs.clear();
  }

  // ---------- 3. 접기/펼치기 (details) ----------
  document.addEventListener("click", (e) => {
    if (!on()) return;                             // 모션 꺼짐: 원래대로 바로 접기/펼치기
    if (e.defaultPrevented || e.button !== 0) return;
    const sum = e.target.closest("summary");
    const det = sum && sum.parentElement;
    if (!det || det.tagName !== "DETAILS" || det.firstElementChild !== sum) return;
    const ctl = e.target.closest("button, input, select, textarea, a, label");
    if (ctl && sum.contains(ctl)) return;            // 제목줄 안의 버튼 등은 그대로
    e.preventDefault();
    const opening = !det.open;                     // (접히는 중이면 .open 은 이미 false로 보임)
    const h0 = det.getBoundingClientRect().height;
    if (det._mAnim) { const old = det._mAnim; det._mAnim = null; old.cancel(); }
    closing.delete(det); det.classList.remove("m-clip");
    openSet.call(det, opening);
    const h1 = det.getBoundingClientRect().height;
    if (Math.abs(h1 - h0) < 1) return;
    if (!opening) { openSet.call(det, true); closing.add(det); }   // 접힐 때는 다 접힌 뒤 실제로 닫는다
    det.classList.add("m-clip");
    const a = det.animate({ height: [h0 + "px", h1 + "px"] },
      opening ? { duration: SPRING.smooth.ms, easing: SPRING.smooth.easing }
              : { duration: 260, easing: "cubic-bezier(.3, 0, .2, 1)" });
    if (opening) for (const c of det.children) if (c !== sum) play(c, { opacity: [0, 1], translate: ["0 -6px", "0 0"] }, SPRING.smooth);
    det._mAnim = a;
    const end = () => {                            // 다음 클릭이 새 애니메이션을 시작했으면 아무것도 안 함
      if (det._mAnim !== a) return false;
      det._mAnim = null; det.classList.remove("m-clip");
      const c = closing.delete(det);
      return c;
    };
    a.onfinish = () => { if (end()) openSet.call(det, false); };
    a.oncancel = end;
  });
  // 접히는 애니메이션 중에도 det.open 을 읽으면 false (app.js 로직은 바로 닫힌 것으로 봄)
  const openDesc = Object.getOwnPropertyDescriptor(HTMLDetailsElement.prototype, "open");
  const openSet = openDesc.set;
  const closing = new Set();
  Object.defineProperty(HTMLDetailsElement.prototype, "open", {
    configurable: true, enumerable: openDesc.enumerable,
    get() { return closing.has(this) ? false : openDesc.get.call(this); },
    set(v) {
      if (closing.has(this)) {                     // 접히는 중에 코드가 열기/닫기를 지시
        if (v) { const a = this._mAnim; closing.delete(this); if (a) a.cancel(); }
        return;
      }
      openSet.call(this, v);
    },
  });

  // ---------- 4. 탭 전환: 화면이 옆으로 밀려 들어옴 ----------
  const modeIdx = () => (document.body.classList.contains("comparing") ? 2 : document.body.classList.contains("previewing") ? 1 : 0);
  let lastMode = 0;
  function onModeChange() {
    const m = modeIdx();
    if (m === lastMode) return;
    const dir = m > lastMode ? 1 : -1;
    lastMode = m;
    const cv = document.querySelector("#view > canvas");
    if (!on()) return;
    if (m === 2) { flyIn(cv); return; }            // A vs B: 멀리서 날아와 정렬
    stopFly();
    if (cv) play(cv, { opacity: [0.35, 1], translate: [`${dir * 48}px 0`, "0 0"], scale: [0.985, 1] }, SPRING.smooth);
  }

  // ---------- 4-1. A vs B 들어갈 때: 판이 안 보일 만큼 먼 곳에서 카메라가 날아와 제자리에 정렬 ----------
  // app.js가 비교용으로 카메라를 맞춘 "최종 위치"를 읽고, 거기서 멀리(14배) + 비스듬히 돌린 곳에서 출발.
  // 거리는 로그 비율로 줄여서(줌 속도가 일정하게 느껴짐) 끝으로 갈수록 스르륵 멈춘다. 마우스를 대면 즉시 멈춤.
  const FLY = spring(1.25, 1);                     // 튕김 없이 길게 감속 (약 2초)
  let fly = null;
  function stopFly(snap) {
    if (!fly) return;
    const f = fly; fly = null;
    if (snap) setPose(f, 1);
    if (f.fade) f.fade.cancel();
    restoreFar(f);
  }
  function restoreFar(f) {
    // 도중에 멈췄는데 아직 아주 멀리 있으면 늘린 범위를 그대로 둔다 (판이 잘려 사라지지 않게)
    const d = f.cam.position.distanceTo ? f.cam.position.distanceTo(f.t) : 0;
    if (f.cam.far !== f.far0 && d * 1.5 < f.far0) { f.cam.far = f.far0; f.cam.updateProjectionMatrix(); }
  }
  function setPose(f, e) {
    const r = f.r1 * Math.pow(f.k, 1 - e);
    const az = f.az1 + f.dAz * (1 - e), po = f.po1 + f.dPo * (1 - e);
    f.cam.position.set(f.t.x + r * Math.sin(po) * Math.cos(az), f.t.y + r * Math.sin(po) * Math.sin(az), f.t.z + r * Math.cos(po));
    f.cam.lookAt(f.t);
    f.last = f.cam.position.clone ? f.cam.position.clone() : null;
    f.lastR = r;
  }
  function flyIn(cv) {
    if (!on()) return;
    stopFly();
    const es = window.__easySlicer;
    if (!es || !es.camera || !es.controls) return;
    const cam = es.camera, t = es.controls.target.clone ? es.controls.target.clone() : es.controls.target;
    const ox = cam.position.x - t.x, oy = cam.position.y - t.y, oz = cam.position.z - t.z;
    const r1 = Math.hypot(ox, oy, oz);
    if (!(r1 > 0)) return;
    const k = 30;                                  // 출발 거리 = 최종 거리 × 30 (판이 점처럼 작아 안 보임)
    const far0 = cam.far;
    if (r1 * k * 1.5 > far0) { cam.far = r1 * k * 1.5; cam.updateProjectionMatrix(); }   // 멀리서도 잘리지 않게 잠깐 늘림
    const po1 = Math.acos(Math.max(-1, Math.min(1, oz / r1)));
    const f = {
      cam, t, r1, k, az1: Math.atan2(oy, ox), po1,
      dAz: 0.75,                                   // 출발할 때 약 43° 옆으로 돌아 있다가 정면으로
      dPo: -Math.min(0.45, po1 - 0.12),            // 출발할 때 더 위에서 내려다보다가 내려옴
      t0: performance.now(), far0,
    };
    fly = f;
    if (cv) f.fade = cv.animate({ opacity: [0, 1] }, { duration: 650, easing: "cubic-bezier(.2, 0, .2, 1)" });
    setPose(f, 0);
    const step = (now) => {
      if (fly !== f) return;
      // 그 사이 app.js가 카메라를 새로 맞췄다면(화면 맞춤 등) 그쪽을 존중하고 멈춤
      if (f.last && f.cam.position.distanceTo(f.last) > f.lastR * 0.02) { fly = null; if (f.fade) f.fade.finish(); restoreFar(f); return; }
      const e = FLY.at((now - f.t0) / 1000);
      setPose(f, e);
      if (e >= 1) { fly = null; restoreFar(f); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // 사용자가 화면을 돌리거나 확대하면 애니메이션은 그 자리에서 멈춤
  const cancelFly = (e) => { if (fly && e.target && e.target.tagName === "CANVAS") stopFly(false); };
  window.addEventListener("pointerdown", cancelFly, true);
  window.addEventListener("wheel", cancelFly, { capture: true, passive: true });

  // ---------- 6. 설정 창을 벽에 붙이기 / 떼기: 책장 넘기듯 "슉" ----------
  // 벽 가까이 끌면: 점선 상자 대신 벽을 따라 은은한 빛 + 창이 벽 쪽 경첩으로 살짝 기울어짐(끌려가는 느낌)
  // 놓으면: 작은 창 → 벽 전체 크기로, 벽 쪽 모서리를 경첩 삼아 한 장 넘어가듯 회전하며 착 붙음
  // 떼면: 반대로 벽에서 한 장 떨어져 나오듯
  let pointerDown = false;
  window.addEventListener("pointerdown", () => { pointerDown = true; }, true);
  const up = () => { pointerDown = false; };
  window.addEventListener("pointerup", up, true);
  window.addEventListener("pointercancel", up, true);
  let leanEl = null;
  function setLean(hint, near) {
    if (!on()) { if (leanEl) { leanEl.classList.remove("m-lean"); leanEl = null; } return; }
    queueMicrotask(() => {                          // app.js가 right/slot-b 표시를 바꾼 뒤에 읽기
      const right = hint.classList.contains("right");
      const ctrl = document.getElementById(right ? "ctrlB" : "ctrlA");
      if (near) {
        if (leanEl && leanEl !== ctrl) leanEl.classList.remove("m-lean");
        if (ctrl && ctrl.classList.contains("floating") && !ctrl.classList.contains("docked")) { ctrl.classList.add("m-lean"); leanEl = ctrl; }
        if (!hint._mOn) {
          hint._mOn = true;
          play(hint, { opacity: [0, 1], translate: [`${right ? 60 : -60}px 0`, "0 0"] }, SPRING.smooth);
        }
      } else {
        hint._mOn = false;
        if (leanEl) { leanEl.classList.remove("m-lean"); leanEl = null; }
      }
    });
  }
  const lastFloatRect = new WeakMap();             // 붙기 직전 작은 창의 위치
  function dockRect(el) {                          // 벽에 붙은 창의 자리 (CSS: 폭 340, 위 0, 아래 84px 비움)
    const v = document.getElementById("view").getBoundingClientRect();
    const w = el.offsetWidth || 340, b = el.classList.contains("slot-b");
    return { left: b ? v.right - w : v.left, right: b ? v.right : v.left + w, top: v.top, width: w, height: Math.max(1, v.height - 84) };
  }
  function pageFlip(el, from, to, docking) {
    const b = el.classList.contains("slot-b");     // A는 왼쪽 벽, B는 오른쪽 벽이 경첩
    const sx = from.width / to.width, sy = from.height / to.height;
    const tx = b ? from.right - to.right : from.left - to.left, ty = from.top - to.top;
    const s = b ? -1 : 1;
    const lean = docking ? 10 : 0;                 // 붙을 때는 기울어 있던 상태에서 시작
    const swing = docking ? 34 : 26;
    const P = "perspective(1400px) ";
    const mid = (k) => `translate(${tx * k}px, ${ty * k}px) scale(${1 + (sx - 1) * k}, ${1 + (sy - 1) * k})`;
    el.style.transformOrigin = b ? "100% 0" : "0 0";
    if (el._mFlip) el._mFlip.cancel();
    const a = el.animate([
      { transform: P + mid(1) + ` rotateY(${s * lean}deg)`, opacity: 1 },
      { transform: P + mid(0.42) + ` rotateY(${s * swing}deg)`, opacity: docking ? 0.92 : 0.9, offset: 0.42 },
      { transform: P + mid(0) + " rotateY(0deg)", opacity: 1 },
    ], docking ? { duration: 620, easing: "cubic-bezier(.22, .9, .24, 1.02)" } : { duration: 420, easing: "cubic-bezier(.2, .8, .3, 1)" });
    el._mFlip = a;
    const done = () => { if (el._mFlip === a) { el._mFlip = null; el.style.transformOrigin = ""; } };
    a.onfinish = a.oncancel = done;
    // 안의 내용은 살짝 늦게 따라오며 또렷해짐
    if (docking) { const body = el.querySelector(".mc-body"); if (body) play(body, { opacity: [0.4, 1] }, SPRING.smooth, { delay: 120, fill: "backwards" }); }
  }
  function onCtrlClass(el, oldCls) {
    if (!on()) return;
    const was = /\bdocked\b/.test(oldCls || ""), now = el.classList.contains("docked");
    if (was === now) return;
    if (now) {
      el.classList.remove("m-lean"); if (leanEl === el) leanEl = null;
      const from = lastFloatRect.get(el);
      if (from && performance.now() - from.at < 1500) pageFlip(el, from, dockRect(el), true);
    } else if (pointerDown && el.classList.contains("floating")) {
      pageFlip(el, dockRect(el), el.getBoundingClientRect(), false);
    }
  }
  function onCtrlStyle(el) {
    if (!el.classList.contains("floating") || el.classList.contains("docked") || el._mFlip) return;
    const v = el.offsetParent ? el.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };   // 기울기(transform) 빼고 실제 자리
    const r = { left: v.left + el.offsetLeft, top: v.top + el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
    r.right = r.left + r.width;
    lastFloatRect.set(el, { left: r.left, right: r.right, top: r.top, width: r.width, height: r.height, at: performance.now() });
  }

  // ---------- 5. 내용이 바뀌는 숫자·결과 ----------
  const SWAP_SEL = "#result dd, .auto-result, .mc-result, #status, .card";
  function swapIn(el) {
    if (!on()) return;
    if (leaving.has(el) || !el.getClientRects().length) return;
    if (el.matches(".card")) play(el, { scale: [0.97, 1], opacity: [0.6, 1] }, SPRING.snappy);
    else if (el.matches("dd")) play(el, { opacity: [0, 1], translate: ["0 5px", "0 0"], filter: ["blur(3px)", "blur(0)"] }, SPRING.smooth);
    else play(el, { opacity: [0.2, 1], translate: ["0 6px", "0 0"] }, SPRING.snappy);
  }
  // 카드는 다시 그려질 때마다가 아니라 숫자가 실제로 바뀔 때만
  const lastText = new WeakMap();

  // ---------- 감시 ----------
  const pendingSwap = new Set();
  let queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; flushSegs(); flushSwap(); }); } }
  function flushSwap() {
    for (const el of pendingSwap) {
      const t = el.textContent;
      if (lastText.get(el) !== t) { const had = lastText.has(el); lastText.set(el, t); if (had && t.trim()) swapIn(el); }
    }
    pendingSwap.clear();
  }
  function init() {
    lastMode = modeIdx();
    document.querySelectorAll(SEG_SEL).forEach((s) => lastOn.set(s, onBtn(s)));
    document.querySelectorAll(SWAP_SEL).forEach((el) => lastText.set(el, el.textContent));
    new MutationObserver((recs) => {
      for (const r of recs) {
        const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!t) continue;
        if (r.type === "attributes") {
          if (t === document.body) onModeChange();
          else if (t.classList.contains("mini-ctrl")) { if (r.attributeName === "class") onCtrlClass(t, r.oldValue); else onCtrlStyle(t); }
          else if (t.matches(SEG_SEL) && (t.classList.contains("swiping") || /swiping/.test(r.oldValue || ""))) t._mSwipe = performance.now();
          else if (t.tagName === "BUTTON" && t.parentElement && t.parentElement.matches(SEG_SEL)) { pendingSegs.add(t.parentElement); queue(); }
        } else {
          const s = t.closest(SWAP_SEL);
          if (s) { pendingSwap.add(s); queue(); }
          if (t.matches(SEG_SEL)) { if (!lastOn.has(t)) lastOn.set(t, onBtn(t)); }
          for (const n of r.addedNodes) if (n.nodeType === 1) {
            n.querySelectorAll && n.querySelectorAll(SEG_SEL).forEach((s2) => lastOn.set(s2, onBtn(s2)));
            if (n.matches(SEG_SEL)) lastOn.set(n, onBtn(n));
            n.querySelectorAll && n.querySelectorAll(SWAP_SEL).forEach((s2) => lastText.set(s2, s2.textContent));
          }
        }
      }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class", "style"], attributeOldValue: true, childList: true, characterData: true });
  }
  // ---------- 7. iOS 슬라이더의 파란 채움 길이 (apple-ui.css의 --fill) ----------
  // 재생 중에는 코드가 값을 바꿔서 input 이벤트가 안 오므로, 값이 바뀐 프레임에만 갱신
  function sliderFill() {
    for (const id of ["layer", "shellOpacity"]) {
      const s = document.getElementById(id);
      if (!s) continue;
      const min = +s.min || 0, max = +s.max || 100, key = s.value + "/" + min + "/" + max;
      if (s._mKey === key) continue;
      s._mKey = key;
      s.style.setProperty("--fill", (max > min ? ((s.value - min) / (max - min)) * 100 : 100) + "%");
    }
    requestAnimationFrame(sliderFill);
  }
  requestAnimationFrame(sliderFill);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
