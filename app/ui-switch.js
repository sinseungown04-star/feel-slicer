// =====================================================================
// ui-switch.js — UI 모드 바꾸기 (머리줄의 모드 버튼)
//   apple : 버전 1 (애플 강화판) = motion.css + apple-ui.css + motion.js 움직임
//   retro : 버전 2 (2000년대 느낌, 초안) = retro.css + retro-icons.js, 움직임 없음
//   cyber : 버전 3 (사이버펑크) = cyber.css, 검은 바탕 + 네온 한 가지 색 (주황/빨강/초록/파랑/보라)
// <link data-ui="모드"> 스타일만 켜고 끄기 때문에 새로고침 없이 바뀌고, 열어 둔 모델·설정은 그대로.
// 고른 모드는 localStorage "easySlicer.ui", 네온 색은 "easySlicer.cyColor" 에 기억.
// 버튼으로 바꿀 때는 그 모드다운 로딩 화면이 잠깐 나오고, 화면이 완전히 가려진 순간에 실제로 바뀜.
//   iOS: 흰 화면 + 앱 아이콘이 통 튀어나옴 + 얇은 파란 진행 막대 → 아이콘이 커지며 사라짐 (약 1.1초)
//   Classic: 파란 바탕 + "불러오는 중" 창 + 초록 블록 진행 막대가 한 칸씩 → 바로 닫힘 (약 1.5초)
//   Cyber: 검은 화면 + 육각 문양 깜빡 + 비스듬한 네온 띠가 글리치로 찢어지며 등장,
//          글자가 깨진 문자에서 "인터페이스 재구축"으로 맞춰짐 → 띠가 찢어지며 사라짐 (약 1.7초)
// =====================================================================
(function () {
  "use strict";
  const KEY = "easySlicer.ui", MODES = ["apple", "retro", "cyber"];
  const CKEY = "easySlicer.cyColor", COLORS = ["orange", "red", "green", "blue", "purple"];
  const NAME = { apple: "iOS", retro: "Classic", cyber: "Cyber" };
  const root = document.documentElement;
  let saved = null, savedColor = null;
  try { saved = localStorage.getItem(KEY); savedColor = localStorage.getItem(CKEY); } catch (e) { /* 무시 */ }
  root.dataset.cy = COLORS.includes(savedColor) ? savedColor : "orange";

  function apply(mode) {
    root.dataset.ui = mode;
    // 꺼진 모드는 media="not all" (disabled 대신): 모든 모드 파일을 처음에 미리 받아 두므로 바꿀 때 멈춤 없음
    document.querySelectorAll("link[data-ui]").forEach((l) => { l.disabled = false; l.media = l.dataset.ui === mode ? "all" : "not all"; });
    if (window.__motionReady) root.classList.toggle("motion", mode === "apple");
    document.querySelectorAll(".ui-switch button[data-ui]").forEach((b) => b.classList.toggle("on", b.dataset.ui === mode));
    // 3D 색(app.js)은 CSS 변수를 읽으므로, 막 켠 스타일 파일이 다 읽힌 뒤에도 한 번 더 알림
    const fire = () => { if (root.dataset.ui === mode) window.dispatchEvent(new CustomEvent("easyslicer:ui", { detail: mode })); };
    fire();
    requestAnimationFrame(() => requestAnimationFrame(fire));
    document.querySelectorAll('link[data-ui="' + mode + '"]').forEach((l) => {
      let ready = false;
      try { ready = !!(l.sheet && l.sheet.cssRules.length); } catch (e) { /* 아직 */ }
      if (!ready) l.addEventListener("load", fire, { once: true });
    });
  }

  // ---------- 네온 색 (사이버 모드) ----------
  function applyColor(c) {
    root.dataset.cy = c;
    document.querySelectorAll(".cy-colors button[data-cy]").forEach((b) => b.classList.toggle("on", b.dataset.cy === c));
    window.dispatchEvent(new CustomEvent("easyslicer:theme", { detail: c }));
  }
  window.setCyColor = function (c, opts) {
    if (!COLORS.includes(c)) return;
    try { localStorage.setItem(CKEY, c); } catch (e) { /* 무시 */ }
    applyColor(c);
    if (opts && opts.quiet) return;      // 시작 화면에서 고를 때: 지직 효과 없이 색만
    // 색이 바뀔 때 머리줄이 짧게 지직
    const h = document.querySelector("header");
    if (h && !REDUCE) { h.classList.remove("cy-flash"); void h.offsetWidth; h.classList.add("cy-flash"); setTimeout(() => h.classList.remove("cy-flash"), 420); }
    if (!REDUCE && root.dataset.ui === "cyber") colorBurst();
  };

  // 색을 바꾸는 순간: 화면 가장자리에 새 색 빛 + 모서리를 따라 꺾인 네온 띠가 그려졌다 사라짐,
  // 화면 전체가 짧게 지직(옆으로 튐 + 가로 줄 번쩍). 약 1초 뒤 흔적 없이 없어짐. 클릭은 막지 않음.
  let burstEl = null;
  function colorBurst() {
    if (burstEl) burstEl.remove();
    const W = innerWidth, H = innerHeight;
    // 네 모서리의 꺾인 띠 (화면 비율에 맞춘 좌표)
    const P = (pts) => pts.map(([x, y]) => `${(x * W).toFixed(1)},${(y * H).toFixed(1)}`).join(" ");
    const bands = [
      [[0, .50], [.035, .58], [.035, .80], [.09, .90], [.30, .90], [.34, 1]],      // 왼쪽 아래
      [[0, .44], [.018, .40], [.018, .16], [.07, .07], [.20, .07], [.24, 0]],       // 왼쪽 위
      [[1, .50], [.965, .60], [.965, .78], [.92, .88], [.72, .88], [.68, 1]],       // 오른쪽 아래
      [[1, .40], [.982, .36], [.982, .14], [.93, .06], [.80, .06], [.77, 0]],       // 오른쪽 위
      [[.40, 1], [.44, .965], [.56, .965], [.60, 1]],                                // 아래 가운데
    ];
    let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
    bands.forEach((b) => {
      const pts = P(b);
      svg += `<polyline class="cb-wide" points="${pts}"/><polyline class="cb-line" points="${pts}"/>`;
    });
    svg += "</svg>";
    const el = document.createElement("div");
    el.className = "cy-burst";
    el.innerHTML = '<div class="cb-edge"></div>' + svg + '<div class="cb-bar"></div><div class="cb-bar"></div><div class="cb-bar"></div>';
    document.body.appendChild(el);
    burstEl = el;
    // 1) 가장자리 빛: 확 켜졌다가 천천히 빠짐
    el.querySelector(".cb-edge").animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: .85, offset: .55 }, { opacity: 0 }],
      { duration: 1100, easing: "ease-out", fill: "forwards" });
    // 2) 꺾인 띠: 선이 그려지듯 뻗고 → 잠깐 깜빡 → 사라짐
    el.querySelectorAll("polyline").forEach((pl, i) => {
      const len = pl.getTotalLength ? pl.getTotalLength() : 2000;
      pl.style.strokeDasharray = len; pl.style.strokeDashoffset = len;
      const d = (i >> 1) * 45;
      pl.animate([{ strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .3 },
        { strokeDashoffset: 0, opacity: .4, offset: .42 }, { strokeDashoffset: 0, opacity: 1, offset: .5 },
        { strokeDashoffset: 0, opacity: 1, offset: .72 }, { strokeDashoffset: -len * .25, opacity: 0 }],
        { duration: 1100, delay: d, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
    });
    // 3) 가로 줄 번쩍 (무작위 높이, 단계식)
    el.querySelectorAll(".cb-bar").forEach((bar, i) => {
      const f = [];
      for (let k = 0; k < 5; k++) f.push({ top: rnd(5, 95).toFixed(1) + "%", height: rnd(2, 9).toFixed(0) + "px",
        transform: `translateX(${rnd(-30, 30).toFixed(0)}%)`, opacity: Math.random() < .3 ? 0 : rnd(.5, .95), easing: "steps(1, end)" });
      f.push({ opacity: 0 });
      bar.animate(f, { duration: 360, delay: i * 40, fill: "both" });
    });
    // 4) 찢긴 틈: 검은 틈 + 네온 가장자리 줄 + 어긋난 무늬가 무작위 높이에서 번쩍
    for (let i = 0; i < 8; i++) { const s = document.createElement("div"); s.className = "cb-tear"; el.appendChild(s); }
    el.querySelectorAll(".cb-tear").forEach((s, i) => {
      const f = [];
      for (let k = 0; k < 7; k++) f.push({ top: rnd(0, 97).toFixed(1) + "%", height: rnd(2, 26).toFixed(0) + "px",
        transform: `translateX(${rnd(-14, 14).toFixed(1)}%)`, opacity: Math.random() < .25 ? 0 : 1, easing: "steps(1, end)" });
      f.push({ opacity: 0 });
      s.animate(f, { duration: 480, delay: i * 22, fill: "both" });
    });
    // 5) 화면이 찢어짐: 머리줄·3D 화면·오른쪽 패널이 따로따로 옆으로 밀리고, 가로 띠가 잘려 나가고(clip),
    //    빨강/청록 색 번짐(RGB 분리)과 기울어짐이 단계식으로 몇 번 반복
    const parts = ["header", "#view", "#panel"].map((q) => document.querySelector(q)).filter(Boolean);
    parts.forEach((t, i) => {
      const f = [{ transform: "none", filter: "none", clipPath: "inset(0)" }];
      for (let k = 0; k < 7; k++) {
        const a = rnd(4, 82), b = a + rnd(2, 14);
        const rgb = Math.random() < .65;
        f.push({
          transform: `translateX(${rnd(-16, 16).toFixed(0)}px) skewX(${rnd(-5, 5).toFixed(1)}deg)`,
          filter: rgb ? `drop-shadow(${rnd(3, 8).toFixed(0)}px 0 0 rgba(255,0,70,.8)) drop-shadow(-${rnd(3, 8).toFixed(0)}px 0 0 rgba(0,235,255,.8))`
                      : "brightness(1.7) saturate(1.5)",
          clipPath: Math.random() < .6 ? `polygon(0 0,100% 0,100% ${a.toFixed(1)}%,0 ${a.toFixed(1)}%,0 ${b.toFixed(1)}%,100% ${b.toFixed(1)}%,100% 100%,0 100%)` : "inset(0)",
          easing: "steps(1, end)",
        });
      }
      f.push({ transform: "none", filter: "none", clipPath: "inset(0)" });
      t.animate(f, { duration: 480, delay: i * 28 });
    });
    setTimeout(() => { if (burstEl === el) { el.remove(); burstEl = null; } }, 1400);
  }

  // ---------- 로딩 화면 ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy = false;

  // 사이버 로딩 화면의 문양: 직접 그린 겹친 육각형 + 가운데 슬라이스 층 무늬 (특정 게임·브랜드 문양 아님)
  const CY_EMBLEM =
    '<svg class="cl-emblem" viewBox="0 0 200 200" aria-hidden="true">' +
    '<polygon class="e1" points="100,8 180,54 180,146 100,192 20,146 20,54" />' +
    '<polygon class="e2" points="100,30 161,65 161,135 100,170 39,135 39,65" />' +
    '<path class="e3" d="M20 54 L52 54 M180 146 L148 146 M100 8 L100 26 M100 192 L100 174" />' +
    '<g class="e4"><rect x="70" y="72" width="60" height="9" /><rect x="76" y="88" width="54" height="9" />' +
    '<rect x="70" y="104" width="60" height="9" /><rect x="76" y="120" width="54" height="9" /></g></svg>';

  function buildLoader(mode) {
    const el = document.createElement("div");
    el.className = "ui-loader ul-" + mode;
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    if (mode === "apple") {
      el.innerHTML =
        '<div class="ul-card"><div class="ul-icon"></div><div class="ul-name">Feel Slicer</div>' +
        '<div class="ul-sub">' + NAME[mode] + ' 화면으로 바꾸는 중</div><div class="ul-bar"><i></i></div></div>';
    } else if (mode === "cyber") {
      el.innerHTML =
        '<div class="cl-stage">' + CY_EMBLEM +
        '<div class="cl-banner"><div class="cl-band"></div><span class="cl-text"></span></div>' +
        '<div class="cl-slice s1"></div><div class="cl-slice s2"></div><div class="cl-slice s3"></div>' +
        '<div class="cl-meta"><span class="cl-code">SYS::UI_CYBER</span><span class="cl-pct">000%</span></div></div>';
    } else {
      const icon = window.__retroIconURL ? window.__retroIconURL("sliders") : "none";
      el.innerHTML =
        '<div class="ul-win"><div class="ul-title"><span class="ul-ticon"></span>Feel Slicer - 화면 설정</div>' +
        '<div class="ul-body"><div class="ul-row"><span class="ul-big" style="background-image:' + icon.replace(/"/g, "&quot;") + '"></span>' +
        '<div><b>' + NAME[mode] + ' 화면을 불러오는 중입니다...</b><div class="ul-step">설정 파일 읽는 중</div></div></div>' +
        '<div class="ul-prog"><i></i></div></div></div>';
    }
    document.body.appendChild(el);
    return el;
  }

  // ---- 사이버 로딩 화면 도우미 ----
  const GLYPHS = "█▓▒░<>/\\|#%&@$01ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ가갸거겨고교구규그기";
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 글자가 깨진 문자 → 왼쪽부터 하나씩 제자리 (해독되는 느낌)
  async function scramble(node, text, ms) {
    const t0 = performance.now();
    for (;;) {
      const p = Math.min(1, (performance.now() - t0) / ms);
      const fixed = Math.floor(text.length * p);
      let s = text.slice(0, fixed);
      for (let i = fixed; i < text.length; i++) s += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      node.textContent = s;
      if (p >= 1) return;
      await wait(40);
    }
  }
  // 띠를 가로로 찢어 좌우로 밀기 (무작위 칸 + 위치, 단계식으로 뚝뚝 끊기게)
  function tear(el, ms, n, amp) {
    const frames = [];
    for (let i = 0; i < n; i++) {
      const top = rnd(0, 85), h = rnd(6, 34);
      frames.push({
        clipPath: `inset(${top.toFixed(1)}% 0 ${Math.max(0, 100 - top - h).toFixed(1)}% 0)`,
        transform: `translate(${rnd(-amp, amp).toFixed(1)}px, ${rnd(-4, 4).toFixed(1)}px) skewX(-18deg)`,
        opacity: Math.random() < .2 ? 0 : 1, easing: "steps(1, end)",
      });
    }
    frames.push({ clipPath: "inset(0 0 100% 0)", transform: "skewX(-18deg)", opacity: 0 });
    return el.animate(frames, { duration: ms, fill: "forwards" });
  }
  function flicker(el, ms) {
    return el.animate([{ opacity: 0 }, { opacity: .9, offset: .1 }, { opacity: .1, offset: .18 }, { opacity: 1, offset: .3 },
      { opacity: .35, offset: .42 }, { opacity: 1, offset: .55 }, { opacity: 1 }], { duration: ms, fill: "forwards", easing: "steps(1, end)" });
  }

  // covered: 로딩 화면이 화면을 다 덮은 순간 한 번 불림 (시작 화면이 그때 뒤에서 사라짐)
  async function switchWithLoader(mode, covered) {
    busy = true;
    let told = false;
    const cover = () => { if (!told) { told = true; if (covered) covered(); } };
    const el = buildLoader(mode);
    try {
      if (mode === "apple") {
        // 흰 화면이 부드럽게 덮임 → 아이콘 등장 → 막대 채움 → (가려진 동안 교체) → 아이콘 확대하며 사라짐
        el.animate({ opacity: [0, 1] }, { duration: REDUCE ? 1 : 220, easing: "ease-out", fill: "forwards" });
        el.querySelector(".ul-icon").animate(
          { transform: ["scale(.6)", "scale(1.06)", "scale(1)"], opacity: [0, 1, 1] },
          { duration: REDUCE ? 1 : 520, easing: "cubic-bezier(.2,.9,.25,1)", fill: "both" });
        el.querySelector(".ul-bar i").animate({ width: ["0%", "70%", "100%"], offset: [0, .55, 1] },
          { duration: REDUCE ? 1 : 900, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
        await wait(REDUCE ? 0 : 240);
        apply(mode); cover();
        await wait(REDUCE ? 0 : 700);
        el.querySelector(".ul-card").animate({ transform: ["scale(1)", "scale(1.18)"], opacity: [1, 0] },
          { duration: REDUCE ? 1 : 300, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
        await el.animate({ opacity: [1, 0] }, { duration: REDUCE ? 1 : 320, delay: REDUCE ? 0 : 80, easing: "ease-in", fill: "forwards" }).finished;
      } else if (mode === "cyber") {
        const text = el.querySelector(".cl-text"), banner = el.querySelector(".cl-banner"), pct = el.querySelector(".cl-pct");
        const slices = [...el.querySelectorAll(".cl-slice")];
        const MSG = "인터페이스 재구축";
        if (REDUCE) { text.textContent = MSG; apply(mode); cover(); await wait(300); return; }
        // 1) 검은 화면이 지직거리며 덮이고 문양이 깜빡이며 켜짐
        el.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .6, offset: .5 }, { opacity: 1 }],
          { duration: 180, fill: "forwards", easing: "steps(1, end)" });
        flicker(el.querySelector(".cl-emblem"), 520);
        await wait(160);
        apply(mode); cover();                          // 화면이 가려진 동안 실제 교체
        // 2) 띠가 찢어진 조각들로 먼저 나타났다가 제자리에 붙음
        slices.forEach((s, i) => tear(s, 420 + i * 90, 7, 70));
        banner.animate([
          { transform: "translateX(-60px) skewX(-18deg)", opacity: 0, clipPath: "inset(40% 0 40% 0)" },
          { transform: "translateX(18px) skewX(-18deg)", opacity: 1, clipPath: "inset(10% 0 55% 0)", offset: .35 },
          { transform: "translateX(-8px) skewX(-18deg)", opacity: 1, clipPath: "inset(0 0 0 0)", offset: .6 },
          { transform: "translateX(0) skewX(-18deg)", opacity: 1, clipPath: "inset(0 0 0 0)" },
        ], { duration: 380, fill: "forwards", easing: "steps(6, end)" });
        // 3) 글자 해독 + 숫자 올라감, 중간중간 띠가 짧게 튐
        const t0 = performance.now(), PCT_MS = 980;
        const pctTimer = setInterval(() => {
          const p = Math.min(1, (performance.now() - t0) / PCT_MS);
          pct.textContent = String(Math.round(p * 100)).padStart(3, "0") + "%";
        }, 40);
        const jolts = [260, 620].map((ms) => setTimeout(() => {
          banner.animate([{ transform: "translateX(0) skewX(-18deg)" }, { transform: "translateX(14px) skewX(-18deg)", offset: .3 },
            { transform: "translateX(-9px) skewX(-18deg)", offset: .6 }, { transform: "translateX(0) skewX(-18deg)" }],
            { duration: 140, easing: "steps(1, end)" });
          slices.forEach((s) => tear(s, 160, 3, 50));
        }, ms));
        await scramble(text, MSG, 760);
        await wait(Math.max(0, PCT_MS - (performance.now() - t0)) + 200);
        clearInterval(pctTimer); jolts.forEach(clearTimeout);
        pct.textContent = "100%";
        // 4) 띠가 찢어지며 사라지고 화면이 지직하며 꺼짐
        slices.forEach((s) => tear(s, 260, 5, 120));
        await banner.animate([
          { transform: "translateX(0) skewX(-18deg)", clipPath: "inset(0 0 0 0)", opacity: 1 },
          { transform: "translateX(30px) skewX(-18deg)", clipPath: "inset(30% 0 20% 0)", opacity: 1, offset: .4 },
          { transform: "translateX(-40px) skewX(-18deg)", clipPath: "inset(48% 0 46% 0)", opacity: .8, offset: .75 },
          { transform: "translateX(120px) skewX(-18deg)", clipPath: "inset(50% 0 50% 0)", opacity: 0 },
        ], { duration: 240, fill: "forwards", easing: "steps(4, end)" }).finished;
        await el.animate([{ opacity: 1 }, { opacity: .3, offset: .3 }, { opacity: .8, offset: .5 }, { opacity: 0 }],
          { duration: 200, fill: "forwards", easing: "steps(1, end)" }).finished;
      } else {
        // 그 시절처럼: 바로 뜨고, 막대가 한 칸씩 차고, 바로 닫힘
        const step = el.querySelector(".ul-step");
        el.querySelector(".ul-prog i").animate({ width: ["0%", "100%"] },
          { duration: REDUCE ? 1 : 1250, easing: "steps(14, end)", fill: "forwards" });
        apply(mode); cover();
        const msgs = ["설정 파일 읽는 중", "창 모양 바꾸는 중", "아이콘 불러오는 중", "거의 다 됐습니다"];
        for (const m of msgs) { step.textContent = m; await wait(REDUCE ? 0 : 330); }
        step.textContent = "완료";
        await wait(REDUCE ? 0 : 120);
      }
    } finally {
      if (root.dataset.ui !== mode) apply(mode);
      cover();
      el.remove();
      busy = false;
    }
  }

  window.setUiMode = function (mode, opts) {
    if (!MODES.includes(mode) || busy) return;
    try { localStorage.setItem(KEY, mode); } catch (e) { /* 무시 */ }
    // opts.loader: 같은 모드라도 로딩 화면을 보여 줌 (시작 화면에서 들어갈 때). 끝나면 풀리는 Promise를 돌려줌
    if (opts && opts.loader && document.body) return switchWithLoader(mode, opts.covered);
    if (mode === root.dataset.ui || (opts && opts.instant) || !document.body) { apply(mode); return; }
    return switchWithLoader(mode);
  };
  apply(MODES.includes(saved) ? saved : "apple");
  document.addEventListener("DOMContentLoaded", () => {
    apply(root.dataset.ui);
    applyColor(root.dataset.cy);
    document.querySelectorAll(".ui-switch button[data-ui]").forEach((b) =>
      b.addEventListener("click", () => window.setUiMode(b.dataset.ui)));
    document.querySelectorAll(".cy-colors button[data-cy]").forEach((b) =>
      b.addEventListener("click", () => window.setCyColor(b.dataset.cy)));
  });
})();
