// Turns the category pages into a small website in dist/. No packages needed:
//   node site/build.mjs
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const SITE = process.env.SITE_URL || "https://aitools.sdxrnx.xyz";
const REPO = "https://github.com/SaddexRnx/sdxrnx-AI-Tools-Directory";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt() + ";");
const ROW = /^\| \*\*(.*?)\*\* \| (.*) \| ([^|]*?) \| ([^|]*?) \|\s*$/;

const cats = readdirSync("categories").filter((f) => f.endsWith(".md")).map((f) => {
  const text = readFileSync(`categories/${f}`, "utf8");
  const tools = text.split("\n").filter((l) => l.startsWith("| **")).map((l) => {
    const m = ROW.exec(l);
    if (!m) throw new Error(`${f}: can't read this row:\n${l}`);
    const url = /\((https?:\/\/[^)\s]+)\)/.exec(m[4])?.[1] ?? "";
    return { name: m[1].replace(/\\\|/g, "|"), desc: m[2].trim().replace(/\\\|/g, "|"), price: m[3].trim(), url };
  });
  return { title: text.split("\n")[0].replace(/^# /, "").trim(), slug: f.slice(0, -3).toLowerCase().replace(/_/g, "-"), tools };
});
cats.sort((a, b) => (a.slug === "miscellaneous") - (b.slug === "miscellaneous") || a.title.localeCompare(b.title));
const all = cats.flatMap((c) => c.tools.map((t) => [t.name, t.desc, t.price, t.url, c.slug])).sort((a, b) => a[0].localeCompare(b[0], "en", { sensitivity: "base" }));
// Tools we know by name and description but have no address for: searchable, not on the category pages.
const more = JSON.parse(readFileSync("data/more-tools.json", "utf8"));
const num = (n) => n.toLocaleString("en");
const total = num(all.length + more.length), linked = num(all.filter((t) => t[3]).length);
const inCat = (c) => num(c.tools.length + more.filter((t) => t[3] === c.slug).length);

const page = ({ title, desc, path, cover, body, script = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<link rel="icon" href="/icon.svg">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header class="cover"><div class="wrap">
<nav><a class="home" href="/"><svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="78" width="76" height="11" rx="0" fill="currentColor" /><rect x="16" y="18" width="15" height="54" rx="0" fill="currentColor" /><rect x="35" y="30" width="15" height="42" rx="0" fill="currentColor" /><rect x="60" y="20" width="15" height="53" rx="0" fill="#fff" transform="rotate(-14 67 46)"/></svg>AI Tools Directory</a><a href="${REPO}/issues/new/choose">Add a tool</a></nav>
${cover}
</div></header>
${body}
<footer><div class="wrap">Being listed isn't an endorsement. Prices change, so check before you pay. Made by <a href="https://sdxrnx.xyz">Saddek Renane</a>. <a href="${REPO}">Source on GitHub</a>.</div></footer>
${script}
</body>
</html>
`;
const row = (t) => `<li><b>${t.url ? `<a href="${esc(t.url)}" target="_blank" rel="noopener nofollow">${esc(t.name)}</a>` : esc(t.name)}</b><p>${esc(t.desc)}</p><i class="${t.price === "Free" ? "free" : ""}">${t.price === "Unknown" ? "" : esc(t.price)}</i></li>`;

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const f of ["style.css", "app.js", "fonts"]) cpSync(`site/${f}`, `dist/${f}`, { recursive: true });
writeFileSync("dist/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="0" fill="#ffd21f"/><g transform="translate(13 13) scale(0.74)"><rect x="12" y="78" width="76" height="11" rx="0" fill="#17150c" /><rect x="16" y="18" width="15" height="54" rx="0" fill="#17150c" /><rect x="35" y="30" width="15" height="42" rx="0" fill="#17150c" /><rect x="60" y="20" width="15" height="53" rx="0" fill="#ffffff" transform="rotate(-14 67 46)"/></g></svg>`);
writeFileSync("dist/tools.json", JSON.stringify([...all.filter((t) => t[3]), ...all.filter((t) => !t[3])]));
writeFileSync("dist/more.json", JSON.stringify(more));
writeFileSync("dist/index.html", page({
  title: "AI Tools Directory",
  desc: `Search ${total} AI tools by name or by what they do.`,
  path: "/",
  cover: `<h1>Find an AI tool by what it does</h1>
<p>${total} tools in ${cats.length} categories, ${linked} of them with a direct link. Type a job, like “subtitles” or “invoice”.</p>
<form class="find" id="form" role="search"><input type="search" id="q" aria-label="Search tools" placeholder="What do you need to do?" autocomplete="off"><label><input type="checkbox" id="free"> Free only</label><label><input type="checkbox" id="link"> With a link</label></form>`,
  body: `<main class="wrap">
<div class="cats" role="group" aria-label="Category"><button data-c="" aria-pressed="true">All <span>${total}</span></button>${cats.map((c) => `<button data-c="${c.slug}" aria-pressed="false">${esc(c.title)} <span>${inCat(c)}</span></button>`).join("")}</div>
<div><p id="count" role="status">Loading ${total} tools</p><ul class="rows" id="rows"></ul>
<p class="none" id="none" hidden>Nothing matches. Try a shorter word, or <a href="${REPO}/issues/new/choose">suggest a tool</a> that should be here.</p>
<button class="more" id="more" hidden>Show more</button>
<noscript><p>Search needs JavaScript. You can browse the categories instead:</p><ul>${cats.map((c) => `<li><a href="/${c.slug}/">${esc(c.title)}</a></li>`).join("")}</ul></noscript></div>
</main>`,
  script: '<script src="/app.js" defer></script>',
}));
for (const c of cats) {
  mkdirSync(`dist/${c.slug}`, { recursive: true });
  writeFileSync(`dist/${c.slug}/index.html`, page({
    title: `${c.title} AI tools`,
    desc: `${c.tools.length.toLocaleString("en")} AI tools for ${c.title.toLowerCase()}, with links and prices.`,
    path: `/${c.slug}/`,
    cover: `<h1>${esc(c.title)}</h1><p>${num(c.tools.length)} picked tools. <a href="/?c=${c.slug}">Search all ${inCat(c)}</a></p>`,
    body: `<main class="wrap"><nav class="cats" aria-label="Categories">${cats.map((x) => `<a href="/${x.slug}/"${x === c ? ' aria-current="page"' : ""}>${esc(x.title)} <span>${x.tools.length.toLocaleString("en")}</span></a>`).join("")}</nav><ul class="rows">${c.tools.map(row).join("")}</ul></main>`,
  }));
}
writeFileSync("dist/404.html", page({ title: "Page not found", desc: "This page doesn't exist.", path: "/404", cover: `<h1>No such page</h1><p><a href="/">Search all ${total} tools</a></p>`, body: "" }));
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...cats.map((c) => `/${c.slug}/`)].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join("")}</urlset>\n`);
writeFileSync("dist/_headers", `/*\n  Content-Security-Policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
console.log(`${total} tools (${linked} with a link), ${cats.length} categories`);
