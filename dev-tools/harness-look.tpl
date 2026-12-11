<!doctype html>
<html><head><meta charset="utf-8"><title>harness</title></head>
<body style="margin:0">
<!-- Visual check of apple-ui.css. STAGE: empty | model | size | ask | preview -->
<script>try { localStorage.setItem("easySlicer.ui", "__UI__"); } catch (e) {}</script>
<iframe id="f" src="/" style="width:1380px;height:770px;border:0;display:block"></iframe>
<script>
const STAGE = "__STAGE__";
const log = (t) => fetch("http://localhost:8199/", { method: "POST", mode: "no-cors", body: t }).catch(() => {});
const f = document.getElementById("f");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
f.onload = async () => {
  try {
    const w = f.contentWindow, d = f.contentDocument, $ = (id) => d.getElementById(id);
    w.addEventListener("error", (e) => log("PAGE ERROR " + e.message + " @" + e.lineno));
    w.addEventListener("unhandledrejection", (e) => log("PAGE REJECT " + (e.reason && e.reason.stack)));
    const settle = async () => { await wait(300); for (let i = 0; i < 80 && $("slice").disabled; i++) await wait(250); };
    await wait(1500);
    if (STAGE !== "empty") {
      const buf = await (await fetch("/jobs/_test/cube.stl")).arrayBuffer();
      const dt = new w.DataTransfer(); dt.items.add(new w.File([buf], "cube.stl"));
      w.dispatchEvent(new w.DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
      await settle(); await wait(500);
    }
    if (STAGE === "model" || STAGE === "size" || STAGE === "ask") { $("tabModel").click(); await wait(900); }
    if (STAGE === "size") { $("sizeBtn").click(); await wait(900); }
    if (STAGE === "ask") {
      $("busyA").hidden = false;
      $("supportAskText").innerHTML = '<svg class="ic warn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 4.6 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.2M12 17h.01"/></svg>' + ' 실패 위험이 <b>72%</b>로 높아요<div class="why">가장 큰 원인: 공중에 뜬 부분이 처지거나 무너짐</div>서포트를 자동으로 만들까요? <span class="why">(바닥에서만 → 약 8%)</span>';
      $("supportAsk").hidden = false; await wait(900);
    }
    if (STAGE === "preview") { $("tabPreview").click(); await wait(900); $("play").click(); await wait(300); }
    const tb = $("toolbar").getBoundingClientRect();
    log(STAGE + " ui=" + d.documentElement.dataset.ui + " motion=" + d.documentElement.classList.contains("motion") + " links " + [...d.querySelectorAll("link[data-ui]")].map((l) => l.getAttribute("href") + (l.media === "not all" ? ":off" : ":on")).join(",") + " | toolbar " + Math.round(tb.left) + "," + Math.round(tb.top) + " " + Math.round(tb.width) + "x" + Math.round(tb.height) + " hidden " + $("toolbar").hidden + " | icons " + d.querySelectorAll("#toolbar svg.ic").length + " | header icons " + d.querySelectorAll("header svg.ic").length);
  } catch (e) { log("HARNESS ERROR " + e.message + " " + e.stack); }
  log("DONE");
};
</script>
</body></html>
