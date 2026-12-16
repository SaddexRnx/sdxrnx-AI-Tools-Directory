const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt() + ";");
const STEP = 80;
const url = new URL(location.href);
let tools = [], shown = STEP, cat = url.searchParams.get("c") || "";
const q = $("#q"), free = $("#free");
q.value = url.searchParams.get("q") || "";
free.checked = url.searchParams.get("free") === "1";

const words = () => q.value.toLowerCase().split(/\s+/).filter(Boolean);
function mark(text, ws) {
  const re = ws.length && new RegExp("(" + ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
  return re ? String(text).split(re).map((p, i) => (i % 2 ? `<mark>${esc(p)}</mark>` : esc(p))).join("") : esc(text);
}
function matches() {
  const ws = words(), out = [];
  for (const t of tools) {
    if (cat && t.c !== cat) continue;
    if (free.checked && t.p !== "Free") continue;
    let score = 0;
    for (const w of ws) {
      const n = t.k.indexOf(w), d = t.l.indexOf(w);
      if (n < 0 && d < 0) { score = -1; break; }
      score += n === 0 ? 4 : n > 0 ? 2 : 1;
    }
    if (score >= 0) out.push([score, t]);
  }
  if (ws.length) out.sort((a, b) => b[0] - a[0]);
  return out.map((x) => x[1]);
}
function draw() {
  const ws = words(), found = matches(), list = found.slice(0, shown);
  $("#count").textContent = found.length === 1 ? "1 tool" : found.length.toLocaleString("en") + " tools";
  $("#rows").innerHTML = list.map((t) => `<li><b>${t.u ? `<a href="${esc(t.u)}" target="_blank" rel="noopener nofollow">${mark(t.n, ws)}</a>` : mark(t.n, ws)}</b><p>${mark(t.d, ws)}</p><i class="${t.p === "Free" ? "free" : ""}">${t.p === "Unknown" ? "" : esc(t.p)}</i></li>`).join("");
  $("#none").hidden = found.length > 0;
  $("#more").hidden = found.length <= shown;
  for (const b of document.querySelectorAll(".cats button")) b.setAttribute("aria-pressed", String(b.dataset.c === cat));
  const u = new URL(location.pathname, location.origin);
  if (q.value.trim()) u.searchParams.set("q", q.value.trim());
  if (cat) u.searchParams.set("c", cat);
  if (free.checked) u.searchParams.set("free", "1");
  history.replaceState(null, "", u);
}
const fresh = () => { shown = STEP; draw(); };
q.addEventListener("input", fresh);
free.addEventListener("change", fresh);
$("#form").addEventListener("submit", (e) => e.preventDefault());
$("#more").addEventListener("click", () => { shown += STEP; draw(); });
document.querySelector(".cats").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) { cat = b.dataset.c; fresh(); }
});
addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
fetch("/tools.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => {
  tools = d.map(([n, dsc, p, u, c]) => ({ n, d: dsc, p, u, c, k: n.toLowerCase(), l: dsc.toLowerCase() }));
  draw();
}).catch(() => { $("#count").textContent = "The list didn't load. Check your connection and reload the page."; });
