// =====================================================================
// retro-icons.js — UI 버전 2 "2000s 클래식"용 컬러 아이콘 (직접 그림)
// 그 시절 아이콘 느낌: 그라데이션 색, 진한 외곽선, 위쪽 광택, 아래로 살짝 그림자.
// 실제 OS의 아이콘 파일은 쓰지 않음 (윈도우 로고처럼 보이는 4색 네모 같은 것도 피함).
// 모던 모드의 선 아이콘은 그대로 두고, [data-ui="retro"] 일 때만 svg.ic[data-ic=이름] 위에 그림을 덮어씀.
// =====================================================================
(function () {
  "use strict";
  const L = (id, a, b, x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const R = (id, a, b) =>
    `<radialGradient id="${id}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  // 자주 쓰는 색
  const BLUE = L("b", "#a8ccff", "#1a56d6"), BLUE_O = "#06276e";
  const GREEN = L("g", "#b2f08e", "#2c9a2c"), GREEN_O = "#1a5e1a";
  const YEL = L("y", "#fff6a8", "#eaa800"), YEL_O = "#8a5a00";
  const SILVER = L("s", "#ffffff", "#9c9c9c");
  const o = (c, w = 1) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
  const rotateBody = (grad, edge) =>
    `<path d="M25 16a9 9 0 1 1-3-6.7" fill="none" stroke="${edge}" stroke-width="6.4" stroke-linecap="round"/>` +
    `<path d="M25 16a9 9 0 1 1-3-6.7" fill="none" stroke="url(#${grad})" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M18 4.2 27.5 4.6 25.6 14z" fill="url(#${grad})" ${o(edge)}/>`;
  const arrowBack =
    `<path d="M10 13h10a7 7 0 0 1 0 14h-6" fill="none" stroke="${BLUE_O}" stroke-width="6.4" stroke-linecap="round"/>` +
    `<path d="M10 13h10a7 7 0 0 1 0 14h-6" fill="none" stroke="url(#b)" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M12 4.5 2.5 13l9.5 8.5z" fill="url(#b)" ${o(BLUE_O)}/>`;

  const I = {
    balance: [L("a", "#fff3b0", "#cf9216"),
      `<path d="M6 10 2.5 18.5M6 10l3.5 8.5M26 10l-3.5 8.5M26 10l3.5 8.5" stroke="#7a4e00" stroke-width=".9" fill="none"/>` +
      `<rect x="14.8" y="6" width="2.4" height="19" rx="1" fill="url(#a)" ${o("#7a4e00", .8)}/>` +
      `<path d="M8.5 28h15l-2.2-3.6h-10.6z" fill="url(#a)" ${o("#7a4e00", .9)}/>` +
      `<rect x="3.5" y="8.2" width="25" height="2.4" rx="1.2" fill="url(#a)" ${o("#7a4e00", .8)}/>` +
      `<path d="M1.5 18.5h9a4.5 3.4 0 0 1-9 0zM21.5 18.5h9a4.5 3.4 0 0 1-9 0z" fill="url(#a)" ${o("#7a4e00", .9)}/>` +
      `<circle cx="16" cy="6.4" r="2.4" fill="url(#a)" ${o("#7a4e00", .8)}/>`],
    shield: [BLUE,
      `<path d="M16 2.5 27 6.5v8.5c0 7-4.8 11.8-11 14.5C9.8 26.8 5 22 5 15V6.5z" fill="url(#b)" ${o(BLUE_O)}/>` +
      `<path d="M16 4.6 25 7.9v3.6c-5 1.7-13 1.7-18 0V7.9z" fill="#fff" opacity=".38"/>` +
      `<path d="m10.5 15.5 4 4 7.5-8.5" fill="none" stroke="${BLUE_O}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="m10.5 15.5 4 4 7.5-8.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`],
    bolt: [YEL,
      `<path d="M18.5 2 6 18h8l-3 12 15-17.5h-8.5z" fill="url(#y)" ${o("#a35a00")}/>` +
      `<path d="M17 5.5 9.8 15.2h4.4" fill="none" stroke="#fff" stroke-width="1.3" opacity=".75"/>`],
    sparkle: [YEL + L("w", "#7a7a7a", "#1a1a1a"),
      `<path d="M5 28 17 16" stroke="#111" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M5 28 17 16" stroke="url(#w)" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M14.6 18.4 17 16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="m22 2.5 2.1 5.3 5.6.4-4.3 3.6 1.4 5.5L22 14.3l-4.8 3 1.4-5.5-4.3-3.6 5.6-.4z" fill="url(#y)" ${o("#a35a00", .9)}/>` +
      `<path d="M8 6v5M5.5 8.5h5M27 20v4M25 22h4" stroke="#f0b000" stroke-width="1.3" stroke-linecap="round"/>`],
    grid: [L("a", "#e8bb78", "#9a6020") + SILVER,          // 간단 설정 = 체크 목록 판
      `<rect x="5.5" y="4.5" width="21" height="25.5" rx="2" fill="url(#a)" ${o("#5a3a10")}/>` +
      `<rect x="8" y="7.5" width="16" height="20" fill="#fff" stroke="#9a9a9a" stroke-width=".6"/>` +
      `<rect x="11" y="2.5" width="10" height="5.5" rx="1.5" fill="url(#s)" ${o("#555", .8)}/>` +
      `<path d="m10.2 12.2 1.6 1.6 2.6-3.1M10.2 17.7l1.6 1.6 2.6-3.1M10.2 23.2l1.6 1.6 2.6-3.1" fill="none" stroke="#1a9a1a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M16.5 12.8h5.5M16.5 18.3h5.5M16.5 23.8h5.5" stroke="#8aa0c0" stroke-width="1.3"/>`],
    sliders: [L("a", "#fdfcf6", "#d3ccb2") + BLUE,          // 상세 설정 = 조절 판
      `<rect x="3" y="4" width="26" height="24" rx="2" fill="url(#a)" ${o("#6b6650")}/>` +
      `<path d="M9 7.5v17M16 7.5v17M23 7.5v17" stroke="#555" stroke-width="1.6"/>` +
      `<rect x="5.8" y="15" width="6.4" height="4.2" rx="1" fill="url(#b)" ${o(BLUE_O, .7)}/>` +
      `<rect x="12.8" y="9" width="6.4" height="4.2" rx="1" fill="url(#b)" ${o(BLUE_O, .7)}/>` +
      `<rect x="19.8" y="18.5" width="6.4" height="4.2" rx="1" fill="url(#b)" ${o(BLUE_O, .7)}/>`],
    layers: [GREEN + YEL + BLUE,
      `<path d="M16 19.5 29.5 24.5 16 29.5 2.5 24.5z" fill="url(#g)" ${o(GREEN_O, .9)}/>` +
      `<path d="M16 14 29.5 19 16 24 2.5 19z" fill="url(#y)" ${o(YEL_O, .9)}/>` +
      `<path d="M16 8.5 29.5 13.5 16 18.5 2.5 13.5z" fill="url(#b)" ${o(BLUE_O, .9)}/>` +
      `<path d="M5.5 13.4 16 9.6" stroke="#fff" stroke-width="1" opacity=".7"/>`],
    cube: [L("l", "#62a6f6", "#2a6ad0") + L("r", "#2a6ad0", "#103a90"),
      `<path d="M16 3 28 9 16 15 4 9z" fill="#a8d4ff" ${o("#0a3a8a", .9)}/>` +
      `<path d="M4 9 16 15v14L4 23z" fill="url(#l)" ${o("#0a3a8a", .9)}/>` +
      `<path d="M28 9 16 15v14l12-6z" fill="url(#r)" ${o("#0a3a8a", .9)}/>` +
      `<path d="M7 9.1 16 4.6" stroke="#fff" stroke-width="1.1" opacity=".75"/>`],
    pillars: [L("a", "#ffd08e", "#e0861c") + L("c", "#ffffff", "#8a8a8a", 1, 0),
      `<rect x="3" y="4" width="26" height="6" rx="1" fill="url(#a)" ${o("#8a4a00", .9)}/>` +
      `<rect x="6" y="10" width="4" height="17" fill="url(#c)" ${o("#555", .7)}/>` +
      `<rect x="14" y="10" width="4" height="17" fill="url(#c)" ${o("#555", .7)}/>` +
      `<rect x="22" y="10" width="4" height="17" fill="url(#c)" ${o("#555", .7)}/>` +
      `<rect x="2.5" y="27" width="27" height="2.6" fill="#777" ${o("#444", .6)}/>`],
    raft: [L("w", "#ecb876", "#a4622a") + BLUE,
      `<rect x="9" y="7" width="14" height="13" rx="1" fill="url(#b)" ${o(BLUE_O, .9)}/>` +
      `<rect x="3" y="20" width="26" height="8" rx="1.5" fill="url(#w)" ${o("#6b3a10", .9)}/>` +
      `<path d="M10 20v8M17 20v8M24 20v8" stroke="#6b3a10" stroke-width=".8"/>`],
    spool: [R("f", "#ffffff", "#9a9a9a") + R("q", "#a8ec86", "#1f7a1f"),
      `<circle cx="16" cy="16" r="13.5" fill="url(#f)" ${o("#444")}/>` +
      `<circle cx="16" cy="16" r="10" fill="url(#q)" ${o(GREEN_O, .9)}/>` +
      `<path d="M9.5 12a7.5 7.5 0 0 1 5-4.8" stroke="#fff" stroke-width="1.3" fill="none" opacity=".7"/>` +
      `<circle cx="16" cy="16" r="4" fill="url(#f)" ${o("#444", .9)}/><circle cx="16" cy="16" r="1.6" fill="#333"/>`],
    plate: [L("p", "#9a9a9a", "#3a3a3a"),
      `<path d="M6 11h20l4 11H2z" fill="url(#p)" ${o("#222")}/>` +
      `<path d="M2 22h28v3.5H2z" fill="#2a2a2a" ${o("#111", .6)}/>` +
      `<path d="M8 14.5h.01M12 14.5h.01M16 14.5h.01M20 14.5h.01M24 14.5h.01M6.5 18.5h.01M11.2 18.5h.01M16 18.5h.01M20.8 18.5h.01M25.5 18.5h.01" stroke="#d8d8d8" stroke-width="1.3" stroke-linecap="round"/>`],
    brim: [BLUE,
      `<rect x="3" y="3" width="26" height="26" rx="3" fill="#fff3d0" stroke="#e08a00" stroke-width="1.7" stroke-dasharray="3.2 2"/>` +
      `<rect x="9" y="9" width="14" height="14" rx="1.5" fill="url(#b)" ${o(BLUE_O, .9)}/>` +
      `<path d="M11 11.5h8" stroke="#fff" stroke-width="1" opacity=".7"/>`],
    move: [BLUE,
      `<path d="M16 1.8l5.4 5.4h-3.3v6.7h6.7v-3.3L30.2 16l-5.4 5.4v-3.3h-6.7v6.7h3.3L16 30.2l-5.4-5.4h3.3v-6.7H7.2v3.3L1.8 16l5.4-5.4v3.3h6.7V7.2h-3.3z" fill="url(#b)" ${o(BLUE_O, .9)}/>` +
      `<path d="M16 4.5 12.5 8" stroke="#fff" stroke-width="1" opacity=".7"/>`],
    rotate: [GREEN, rotateBody("g", GREEN_O)],
    reset: [BLUE, `<g transform="translate(32 0) scale(-1 1)">${rotateBody("b", BLUE_O)}</g><circle cx="16" cy="16" r="2.2" fill="url(#b)" ${o(BLUE_O, .8)}/>`],
    rot90: [BLUE + GREEN,
      `<rect x="2.5" y="13.5" width="15" height="15" rx="1.5" fill="url(#b)" ${o(BLUE_O, .9)}/>` +
      `<path d="M8.5 7.5h6a8 8 0 0 1 8 8v3" fill="none" stroke="${GREEN_O}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M8.5 7.5h6a8 8 0 0 1 8 8v3" fill="none" stroke="url(#g)" stroke-width="3.8" stroke-linecap="round"/>` +
      `<path d="m17.5 17.5 5 7 5-7z" fill="url(#g)" ${o(GREEN_O)}/>`],
    ruler: [YEL,
      `<g transform="rotate(-35 16 16)"><rect x="0.5" y="11" width="31" height="10" rx="1" fill="url(#y)" ${o(YEL_O)}/>` +
      `<path d="M4.5 11v4.2M8.5 11v3M12.5 11v4.2M16.5 11v3M20.5 11v4.2M24.5 11v3M28.5 11v4.2" stroke="#5a4000" stroke-width=".9"/>` +
      `<path d="M2 19.5h28" stroke="#fff" stroke-width=".9" opacity=".6"/></g>`],
    target: [R("r", "#ff9282", "#c01010"),
      `<circle cx="16" cy="16" r="13.5" fill="url(#r)" ${o("#7a0000")}/>` +
      `<circle cx="16" cy="16" r="9.2" fill="#fff" ${o("#7a0000", .6)}/>` +
      `<circle cx="16" cy="16" r="5" fill="url(#r)" ${o("#7a0000", .6)}/>` +
      `<circle cx="16" cy="16" r="1.8" fill="#fff"/>`],
    fit: [R("l", "#ffffff", "#a8d0ff"),                          // 화면 맞춤 = 돋보기
      `<path d="m20 20 8.5 8.5" stroke="#4a2808" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="m20 20 8.5 8.5" stroke="#b46c30" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="13" cy="13" r="9.2" fill="url(#l)" stroke="#333" stroke-width="2.6"/>` +
      `<path d="M7.8 11.5a5.5 5.5 0 0 1 4-4.2" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`],
    undo: [BLUE, arrowBack],
    redo: [BLUE, `<g transform="translate(32 0) scale(-1 1)">${arrowBack}</g>`],
    folder: [L("k", "#ffe79a", "#dcaa28") + L("f", "#fff7cc", "#f0c440"),
      `<path d="M2 8a2 2 0 0 1 2-2h8l3 3h13a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="url(#k)" ${o("#9a6a00", .9)}/>` +
      `<path d="M2 13.5h28l-1.6 12.7a2 2 0 0 1-2 1.8H4a2 2 0 0 1-2-2z" fill="url(#f)" ${o("#9a6a00", .9)}/>` +
      `<path d="M4 15.5h24" stroke="#fff" stroke-width="1" opacity=".8"/>`],
    split: [L("t", "#3d8cf7", "#0047d0") + L("u", "#b47ef0", "#6a2cc4"),
      `<rect x="1.5" y="5" width="13.5" height="22" rx="1.2" fill="#fff" ${o("#0a3a8a", .9)}/>` +
      `<path d="M1.5 6.2a1.2 1.2 0 0 1 1.2-1.2h11.1a1.2 1.2 0 0 1 1.2 1.2v3.3H1.5z" fill="url(#t)"/>` +
      `<rect x="17" y="5" width="13.5" height="22" rx="1.2" fill="#fff" ${o("#3c1680", .9)}/>` +
      `<path d="M17 6.2A1.2 1.2 0 0 1 18.2 5h11.1a1.2 1.2 0 0 1 1.2 1.2v3.3H17z" fill="url(#u)"/>` +
      `<path d="M4 14h8M4 17.5h6M19.5 14h8M19.5 17.5h6" stroke="#9aa" stroke-width="1.2"/>`],
    tray: [L("a", "#fafafa", "#ababab") + GREEN,
      `<path d="M3 18 7 8h18l4 10v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="url(#a)" ${o("#555", .9)}/>` +
      `<path d="M3 18h7l2 3h8l2-3h7" fill="none" stroke="#555" stroke-width=".9" stroke-linejoin="round"/>` +
      `<path d="M13 1.5h6v7.5h4l-7 7.5-7-7.5h4z" fill="url(#g)" ${o(GREEN_O)}/>`],
    warn: [YEL,
      `<path d="M16 2.5 30.5 28.5h-29z" fill="url(#y)" ${o(YEL_O, 1.2)}/>` +
      `<path d="M16 11v8.5" stroke="#000" stroke-width="3.2" stroke-linecap="round"/><circle cx="16" cy="24" r="1.9"/>`],
    download: [BLUE + SILVER,                                   // 저장 = 플로피 디스크
      `<path d="M4 3h20l5 5v19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z" fill="url(#b)" ${o(BLUE_O)}/>` +
      `<rect x="9" y="3" width="13" height="8.5" fill="url(#s)" ${o("#555", .7)}/><rect x="17.5" y="4.5" width="3" height="5.5" fill="#333"/>` +
      `<rect x="7.5" y="16" width="17" height="11.5" fill="#fff" ${o("#777", .6)}/>` +
      `<path d="M10 19.5h12M10 23h9" stroke="#c22" stroke-width="1.1"/>`],
    info: [R("i", "#a8ccff", "#1a56d6"),
      `<circle cx="16" cy="16" r="13.5" fill="url(#i)" ${o(BLUE_O)}/>` +
      `<path d="M16 14v9" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="16" cy="9.4" r="2.1" fill="#fff"/>`],
  };
  const SHADOW = `<filter id="sh" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx=".9" dy="1.1" stdDeviation=".6" flood-color="#000" flood-opacity=".38"/></filter>`;
  const url = (name) => {
    const [defs, body] = I[name];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs>${SHADOW}${defs}</defs><g filter="url(#sh)">${body}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
  window.__retroIconURL = (name) => (I[name] ? url(name) : "none");

  // [data-ui="retro"] 일 때만: 선 아이콘의 선을 숨기고 컬러 그림을 배경으로
  let css = "";
  for (const name of Object.keys(I)) {
    css += `[data-ui="retro"] svg.ic[data-ic="${name}"]{background:${url(name)} center/contain no-repeat;stroke:none;overflow:visible}` +
           `[data-ui="retro"] svg.ic[data-ic="${name}"]>*{display:none}`;
  }
  // 저장 단추 앞 아이콘(마스크로 그린 것) → 플로피 디스크
  css += `:root[data-ui="retro"]{--x-floppy:${url("download")}}`;
  const style = document.createElement("style");
  style.id = "retro-icons";
  style.textContent = css;
  document.head.appendChild(style);
})();
