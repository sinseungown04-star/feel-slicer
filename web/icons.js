// 선 아이콘 (애플 아이콘 느낌으로 직접 그린 것: 24칸, 둥근 끝, 굵기 1.8, 글자색을 따라감)
const P = {
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  balance: '<path d="M12 4v16M8 20h8M5 7.5h14"/><path d="M5 7.5 2.5 13a2.6 2.6 0 0 0 5 0z"/><path d="M19 7.5 16.5 13a2.6 2.6 0 0 0 5 0z"/>',
  shield: '<path d="M12 3.2 19 6v5.6c0 4.3-2.9 7.6-7 9.2-4.1-1.6-7-4.9-7-9.2V6z"/><path d="m9 12 2.1 2.1L15.2 10"/>',
  bolt: '<path d="M13.2 3 5.5 13.2h5.8L10.6 21l7.9-10.4h-5.9z"/>',
  sparkle: '<path d="M11 3.5c.6 3.9 2.2 5.5 6 6.1-3.8.6-5.4 2.2-6 6.1-.6-3.9-2.2-5.5-6-6.1 3.8-.6 5.4-2.2 6-6.1z"/><path d="M18.5 14.5c.3 1.7 1 2.4 2.6 2.7-1.6.3-2.3 1-2.6 2.7-.3-1.7-1-2.4-2.6-2.7 1.6-.3 2.3-1 2.6-2.7z"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  warn: '<path d="M10.3 4.6 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.2M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>',
  cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 20 7.5M12 12 4 7.5M12 12v9"/>',
  pillars: '<path d="M4 5.5h16"/><path d="M7.5 5.5v14M12 5.5v14M16.5 5.5v14"/><path d="M4 19.5h16"/>',
  raft: '<rect x="3.5" y="15" width="17" height="4.5" rx="1.5"/><path d="M8 15V8.5a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 8.5V15"/>',
  spool: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5V9"/>',
  plate: '<rect x="3" y="9" width="18" height="6" rx="2"/><path d="M7 12h.01M10.3 12h.01M13.7 12h.01M17 12h.01"/>',
  // ---- 툴바 / 머리줄 / 배너 (iOS 느낌으로 직접 그림) ----
  move: '<path d="M12 3.5v17M3.5 12h17"/><path d="m9.5 6 2.5-2.5L14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5 3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>',
  rotate: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 4.2v3.6h-3.6"/>',
  rot90: '<rect x="4" y="10" width="10" height="10" rx="2.5"/><path d="M9 4.5h3.5a6 6 0 0 1 6 6V14"/><path d="m16 11.6 2.5 2.6 2.5-2.6"/>',
  ruler: '<rect x="2.8" y="8.2" width="18.4" height="7.6" rx="2" transform="rotate(-35 12 12)"/><path d="m7.4 13.6 1.3 1.8M10.2 11.6l1.3 1.8M13 9.6l1.3 1.8M15.8 7.6l1.3 1.8"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.2 4.2v3.6h3.6"/><circle cx="12" cy="12" r="1.4"/>',
  fit: '<path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5"/>',
  undo: '<path d="M9 5 4.5 9.5 9 14"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/>',
  redo: '<path d="m15 5 4.5 4.5L15 14"/><path d="M19.5 9.5H10a5.5 5.5 0 0 0 0 11h3"/>',
  folder: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M12 11v5M9.5 13.5h5"/>',
  split: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M12 5v14"/><path d="M7 10.5h1.5M15.5 10.5H17"/>',
  tray: '<path d="M4 13.5 6.3 6.6A2 2 0 0 1 8.2 5.2h7.6a2 2 0 0 1 1.9 1.4L20 13.5v4.3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13.5h4.5l1.2 2h4.6l1.2-2H20"/><path d="M12 7.5v5M9.8 10.3 12 12.5l2.2-2.2"/>',
  xmark: '<path d="M7 7l10 10M17 7 7 17"/>',
  play: '<path fill="currentColor" d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.2-6.4a1 1 0 0 0 0-1.7L9.5 4.7a1 1 0 0 0-1.5.9z"/>',
  pause: '<rect fill="currentColor" x="6.5" y="5" width="4" height="14" rx="1.3"/><rect fill="currentColor" x="13.5" y="5" width="4" height="14" rx="1.3"/>',
  brim: '<rect x="8.5" y="8.5" width="7" height="7" rx="1.5"/><rect x="4" y="4" width="16" height="16" rx="4" stroke-dasharray="2.6 2.6"/>',
};
export function ic(name, cls = "") {
  return `<svg class="ic ${cls}" data-ic="${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
}
// HTML 안의 <i data-ic="이름"></i> 를 아이콘으로 바꿈
export function fillIcons(root = document) {
  root.querySelectorAll("i[data-ic]").forEach((el) => { el.outerHTML = ic(el.dataset.ic); });
}
// CSS 마스크용 (버튼 앞 아이콘)
export const ICON_URL = (name, color = "black") => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${color}' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>${P[name].replace(/"/g, "'")}</svg>`)}")`;
