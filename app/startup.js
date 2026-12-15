// =====================================================================
// startup.js — 앱을 처음 열 때 나오는 화면
//   1) 로고 로딩 화면: 우리 로고(층이 한 장씩 쌓이고 노즐이 지나감) + 진행 막대
//   2) 테마 고르기 창: iOS / Classic / Cyber 카드 (Cyber는 네온 색 5가지도 고름)
//      ← → 로 고르고 Enter 로 시작.
// 머리줄의 UI 모드 버튼은 그대로 있으니 언제든 바꿀 수 있음.
// 우리 테스트 페이지(/jobs/_test/) 안에서는 나오지 않음 — 주소에 ?start=1 을 붙이면 거기서도 나옴.
// ui-switch.js 다음에 읽는 일반 스크립트 (setUiMode / setCyColor 를 씀).
// =====================================================================
(function () {
  const root = document.documentElement;
  // 전시 사이트처럼 다른 페이지에 끼워 넣은 경우에는 시작 화면이 나와야 하므로, 우리 테스트 페이지일 때만 건너뜀
  let inTest = false;
  try { inTest = window.parent !== window && window.parent.location.pathname.startsWith("/jobs/_test/"); } catch (e) { /* 다른 사이트 안: 테스트 아님 */ }
  const forced = /[?&]start=1/.test(location.search);
  if (inTest && !forced) return;

  const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  root.classList.add("es-boot");     // 앱 화면은 시작 화면이 끝날 때까지 숨김 (깜빡임 방지)

  // 우리 로고: 비스듬히 본 판 4장이 아래부터 쌓이고, 위에 노즐
  const LOGO =
    '<svg class="es-logo" viewBox="0 0 120 120" aria-hidden="true">' +
      '<defs><linearGradient id="esTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#3a7bff"/></linearGradient></defs>' +
      [0, 1, 2, 3].map((i) => {
        const y = 88 - i * 13;
        return '<g class="es-slab" style="--i:' + i + '">' +
          '<path d="M20 ' + y + ' L60 ' + (y + 16) + ' L100 ' + y + ' L100 ' + (y + 7) + ' L60 ' + (y + 23) + ' L20 ' + (y + 7) + 'Z" fill="#1f3f8f" opacity=".9"/>' +
          '<path d="M20 ' + y + ' L60 ' + (y - 16) + ' L100 ' + y + ' L60 ' + (y + 16) + 'Z" fill="url(#esTop)"/>' +
          '</g>';
      }).join("") +
      '<g class="es-nozzle"><path d="M52 4 H68 V14 H64 L60 22 L56 14 H52Z" fill="#e8eef8"/><circle cx="60" cy="24" r="2.2" fill="#ffb84d"/></g>' +
    '</svg>';

  const THEMES = [
    { id: "apple", name: "iOS", desc: "애플 기반<br>깔끔한 화면과 부드러운 움직임" },
    { id: "retro", name: "Classic", desc: "2000년대 윈도우 기반<br>빈티지한 입체 그래픽" },
    { id: "cyber", name: "Cyber", desc: "사이버펑크 기반<br>네온 색과 글리치 효과" },
  ];
  const COLORS = [["orange", "주황"], ["red", "빨강"], ["green", "초록"], ["blue", "파랑"], ["purple", "보라"]];

  // 카드 안의 작은 화면 미리보기 (그림 파일 없이 상자로)
  const mock = (id) =>
    '<div class="es-mock m-' + id + '">' +
      '<div class="mk-head"><i></i><b></b><b></b></div>' +
      '<div class="mk-body"><div class="mk-view"><span class="mk-cube"></span><div class="mk-bar"><i></i><i></i><i></i></div></div>' +
      '<div class="mk-side"><i></i><i class="on"></i><i></i><i></i><u></u></div></div>' +
    '</div>';

  function build() {
    const el = document.createElement("div");
    el.className = "es-start";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Feel Slicer 시작");
    el.innerHTML =
      '<div class="es-bg"></div>' +
      '<div class="es-splash">' + LOGO +
        '<div class="es-name">Feel Slicer</div>' +
        '<div class="es-sub">쉽게 쓰는 3D 프린팅 슬라이서 · A1</div>' +
        '<div class="es-prog"><i></i></div>' +
        '<div class="es-step">준비하는 중…</div>' +
      '</div>' +
      '<div class="es-pick" hidden>' +
        '<h1>화면 테마를 골라 주세요</h1>' +
        '<p>나중에 위쪽 <b>UI</b> 버튼으로 언제든 바꿀 수 있어요.</p>' +
        '<div class="es-cards" role="radiogroup" aria-label="테마">' +
          THEMES.map((t, i) =>
            '<button class="es-card" role="radio" data-ui="' + t.id + '" style="--n:' + i + '">' + mock(t.id) +
              '<span class="es-cname">' + t.name + '</span><span class="es-cdesc">' + t.desc + '</span>' +
              (t.id === "cyber"
                ? '<span class="es-colors" role="group" aria-label="네온 색">' +
                    COLORS.map(([c, n]) => '<i data-cy="' + c + '" title="' + n + '" tabindex="-1"></i>').join("") + '</span>'
                : "") +
            '</button>').join("") +
        '</div>' +
        '<div class="es-foot">' +
          '<button class="es-go">시작하기 <span>→</span></button>' +
        '</div>' +
        '<div class="es-keys">← → 고르기 · Enter 시작</div>' +
      '</div>';
    return el;
  }

  async function run() {
    const el = build();
    document.body.appendChild(el);
    const $ = (s) => el.querySelector(s);
    const bar = $(".es-prog i"), step = $(".es-step");

    // ---- 1) 로고 로딩: 실제 페이지 로드(3D 엔진 파일 등)를 기다리되 최소 1.6초 보여 줌 ----
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true }));
    const MIN = REDUCE ? 300 : 1700;
    const t0 = performance.now();
    const steps = ["준비하는 중…", "3D 화면 불러오는 중…", "프린터 설정 확인 중…", "거의 다 됐어요"];
    let done = false;
    loaded.then(() => { done = true; });
    await new Promise((resolve) => {
      const tick = () => {
        const t = performance.now() - t0;
        // 로드가 끝나기 전엔 90%까지만
        const p = Math.min(done ? 1 : 0.9, t / MIN);
        bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
        step.textContent = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
        if (done && t >= MIN) return resolve();
        if (t > 8000) return resolve();               // 너무 오래 걸리면 그냥 진행
        requestAnimationFrame(tick);
      };
      tick();
    });

    // ---- 2) 테마 고르기 ----
    el.classList.add("picking");
    await wait(REDUCE ? 0 : 380);
    $(".es-splash").hidden = true;
    const pick = $(".es-pick");
    pick.hidden = false;

    const cards = [...el.querySelectorAll(".es-card")];
    let cur = root.dataset.ui || "apple";
    let color = root.dataset.cy || "orange";
    const show = () => {
      cards.forEach((c) => { const on = c.dataset.ui === cur; c.classList.toggle("on", on); c.setAttribute("aria-checked", on); });
      el.querySelectorAll(".es-colors i").forEach((d) => d.classList.toggle("on", d.dataset.cy === color));
      el.dataset.cy = color;                             // 카드 미리보기 색
    };
    show();
    cards.forEach((c) => {
      c.addEventListener("click", (e) => {
        const dot = e.target.closest(".es-colors i");
        if (dot) color = dot.dataset.cy;
        if (cur === c.dataset.ui && !dot && e.detail >= 2) { go(); return; }   // 같은 카드를 두 번 누르면 바로 시작
        cur = c.dataset.ui; show();
      });
      c.addEventListener("dblclick", () => { cur = c.dataset.ui; show(); go(); });
    });
    const onKey = (e) => {
      const i = THEMES.findIndex((t) => t.id === cur);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        cur = THEMES[(i + (e.key === "ArrowRight" ? 1 : THEMES.length - 1)) % THEMES.length].id; show(); e.preventDefault();
      } else if (e.key === "Enter") { e.preventDefault(); go(); }
    };
    window.addEventListener("keydown", onKey, true);
    $(".es-go").addEventListener("click", () => go());
    $(".es-go").focus({ preventScroll: true });

    let going = false;
    async function go() {
      if (going) return; going = true;
      window.removeEventListener("keydown", onKey, true);
      if (window.setCyColor) window.setCyColor(color, { quiet: true });
      await leave(el, cur);
    }
  }

  // 시작 화면을 닫음: 고른 테마의 로딩 화면(모드 바꿀 때와 같은 것)이 위에 덮이고,
  // 다 덮인 순간 시작 화면은 뒤에서 치워짐 → 로딩이 끝나면 앱이 그 테마로 보임
  async function leave(el, mode) {
    el.classList.add("leaving");                      // 로딩 화면(z 9999) 아래로 내려감
    const clear = () => { root.classList.remove("es-boot"); el.remove(); };
    if (window.setUiMode) {
      try { await window.setUiMode(mode, { loader: true, covered: clear }); } catch (e) { /* 무시 */ }
    }
    clear();
    window.dispatchEvent(new CustomEvent("easyslicer:started", { detail: mode }));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
