// Builds the website (https://ckgiri.github.io/known-ai-bots) from bots.json into _site:
//   index.html         search, filters, User-Agent lookup and a robots.txt builder
//   bots/<name>.html   one page per bot: who runs it, what it's for, how to block and verify it
//   sitemap.xml, robots.txt, bots.json, schema.json, style.css, app.js, .nojekyll
//   node scripts/site.mjs [output folder]   (GitHub Actions publishes _site to GitHub Pages)
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const out = resolve(process.argv[2] ?? join(root, "_site"));
const SITE = "https://ckgiri.github.io/known-ai-bots";
// The site lives under this path, so every link starts with it.
const BASE = "/known-ai-bots";
const REPO = "https://github.com/ckgiri/known-ai-bots";

const data = JSON.parse(readFileSync(join(root, "bots.json"), "utf8"));
const bots = [...data.bots].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const PURPOSE = {
  training: { label: "AI training", text: "collects pages to train AI models" },
  search: { label: "AI search", text: "powers an AI search or answer product, which can link back to your site" },
  user: { label: "User fetch", text: "fetches a page because a person asked an AI assistant or agent to" },
  other: { label: "Other AI", text: "is used for other AI purposes, or its purpose isn't documented" },
};
const ROBOTS = {
  yes: "Yes, the operator says it obeys robots.txt.",
  no: "No. The operator says robots.txt doesn't apply, usually because a person asked for the page.",
  partial: "Partly. The operator says it obeys robots.txt with conditions.",
};

const page = ({ title, description, path, body, scripts = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:type" content="website">
<link rel="icon" href="${BASE}/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${BASE}/style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${BASE}/"><img src="${BASE}/icon.svg" alt="" width="26" height="26"> Known AI Bots</a>
  <nav><a href="${BASE}/#list">List</a><a href="${BASE}/#lookup">Lookup</a><a href="${BASE}/#robots">robots.txt</a><a href="${REPO}">GitHub</a></nav>
</div></header>
<main id="main" class="wrap">
${body}
</main>
<footer class="foot"><div class="wrap">
  <p>${data.count} bots · updated ${esc(data.updated)} · <a href="${REPO}">Open source</a> (MIT) · <a href="${BASE}/bots.json">bots.json</a> · <a href="${REPO}/blob/main/CONTRIBUTING.md">Suggest a bot</a></p>
  <p class="muted">Checked every week against the operators' documentation and IP-range files.</p>
</div></footer>
${scripts}
</body>
</html>
`;

const counts = Object.fromEntries(Object.keys(PURPOSE).map((p) => [p, bots.filter((b) => b.purpose === p).length]));

const index = page({
  title: "Known AI Bots: the open list of AI crawlers, AI search bots and agents",
  description: `An open list of ${data.count} known AI bots (GPTBot, ClaudeBot, PerplexityBot and more): who runs each one, what it's for, whether it obeys robots.txt, and how to verify it. Ready-made robots.txt, nginx, Apache, Caddy and Cloudflare rules.`,
  path: "/",
  body: `
<section class="hero">
  <h1>Know which AI bots visit your site</h1>
  <p class="lead">An open list of <strong>${data.count} AI bots</strong>: who runs each one, what it's for, whether it obeys robots.txt, and how to tell a real one from a fake.</p>
  <ul class="stats">
    ${Object.entries(PURPOSE).map(([p, { label }]) => `<li><span>${counts[p]}</span>${label}</li>`).join("\n    ")}
  </ul>
</section>

<section id="lookup" class="card">
  <h2>Look up a User-Agent</h2>
  <p class="muted">Paste a User-Agent from your logs.</p>
  <label class="sr" for="ua">User-Agent</label>
  <textarea id="ua" rows="2" spellcheck="false" placeholder="Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)"></textarea>
  <p id="ua-result" class="result" aria-live="polite"></p>
</section>

<section id="list">
  <h2>The list</h2>
  <div class="filters">
    <label class="sr" for="q">Search bots</label>
    <input id="q" type="search" placeholder="Search by bot or operator">
    <div class="chips" role="group" aria-label="Filter by purpose">
      <button type="button" data-purpose="" aria-pressed="true">All</button>
      ${Object.entries(PURPOSE).map(([p, { label }]) => `<button type="button" data-purpose="${p}" aria-pressed="false">${label}</button>`).join("\n      ")}
    </div>
  </div>
  <div class="table-wrap">
  <table class="bots">
    <thead><tr><th scope="col">Bot</th><th scope="col">Operator</th><th scope="col">Purpose</th><th scope="col">Obeys robots.txt</th><th scope="col">Verify by</th></tr></thead>
    <tbody>
      ${bots
        .map(
          (b) => `<tr data-purpose="${b.purpose}" data-text="${esc(`${b.name} ${b.operator}`.toLowerCase())}"><td><a href="${BASE}/bots/${slug(b.name)}.html">${esc(b.name)}</a>${b.robotsTxtOnly ? ' <span class="tag">robots.txt only</span>' : ""}</td><td>${esc(b.operator)}</td><td><span class="pill ${b.purpose}">${PURPOSE[b.purpose].label}</span></td><td>${{ yes: "Yes", no: "No", partial: "Partly" }[b.respectsRobotsTxt] ?? "–"}</td><td>${b.ipRanges ? "IP ranges" : b.reverseDns?.length ? "Reverse DNS" : "–"}</td></tr>`,
        )
        .join("\n      ")}
    </tbody>
  </table>
  </div>
  <p id="empty" class="muted" hidden>No bots match.</p>
</section>

<section id="robots" class="card">
  <h2>Build your robots.txt</h2>
  <p class="muted">Choose what to block. Blocking only AI training keeps you in ChatGPT search, Perplexity and other AI answers that send visitors.</p>
  <div class="checks">
    ${Object.entries(PURPOSE).map(([p, { label, text }]) => `<label><input type="checkbox" value="${p}"${p === "training" ? " checked" : ""}> <strong>${label}</strong> <span class="muted">${text}</span></label>`).join("\n    ")}
  </div>
  <pre><code id="robots-out"></code></pre>
  <button type="button" id="copy">Copy</button>
  <p class="muted">robots.txt is a request; well-behaved bots follow it. To enforce it on your server, use the ready-made <a href="${REPO}/blob/main/nginx-block-ai-bots.conf">nginx</a>, <a href="${REPO}/blob/main/.htaccess">Apache</a>, <a href="${REPO}/blob/main/Caddyfile">Caddy</a> or <a href="${REPO}/blob/main/cloudflare-expression.txt">Cloudflare</a> rules.</p>
</section>

<section class="card">
  <h2>Use the data</h2>
  <pre><code>curl ${SITE}/bots.json
npm install known-ai-bots</code></pre>
  <p class="muted">Free to use under the MIT license. Each bot has a <code>name</code>, <code>operator</code>, <code>purpose</code>, and, where known, <code>docs</code>, <code>respectsRobotsTxt</code>, <code>ipRanges</code> and <code>reverseDns</code>. See the <a href="${BASE}/schema.json">schema</a>.</p>
</section>
`,
  scripts: `<script type="application/json" id="data">${JSON.stringify(bots.map((b) => ({ n: b.name, o: b.operator, p: b.purpose, r: !!b.robotsTxtOnly, t: b.userAgentTokens ?? [] }))).replace(/</g, "\\u003c")}</script>
<script src="${BASE}/app.js" defer></script>`,
});

const botPage = (b) => {
  const purpose = PURPOSE[b.purpose];
  const signed = b.signatureAgent
    ? `<p>${esc(b.name)} signs its requests (Web Bot Auth). Real requests carry <code>Signature-Agent: "${esc(b.signatureAgent)}"</code>, and the public keys to check the signature are at <a href="${esc(b.signatureAgent)}/.well-known/http-message-signatures-directory">${esc(b.signatureAgent)}/.well-known/http-message-signatures-directory</a>.</p>`
    : "";
  const verify = b.ipRanges
    ? `<p>${esc(b.operator)} publishes the IP addresses ${esc(b.name)} uses: <a href="${esc(b.ipRanges)}">${esc(b.ipRanges)}</a>. A request that claims to be ${esc(b.name)} from any other address is fake.</p>`
    : b.reverseDns?.length
      ? `<p>Real requests come from hosts ending in ${b.reverseDns.map((d) => `<code>${esc(d)}</code>`).join(" or ")}. Look up the IP's hostname (reverse DNS), check the ending, then look the hostname up again to confirm it returns the same IP.</p>`
      : `<p>${esc(b.operator)} doesn't publish IP addresses or hostnames for ${esc(b.name)}, so a request that claims to be ${esc(b.name)} can't be confirmed. Treat the User-Agent as a claim.</p>`;
  const tokens = [b.name, ...(b.userAgentTokens ?? [])];
  const block = b.robotsTxtOnly
    ? `<p>${esc(b.name)} never appears in your logs: it's a robots.txt token only. Add this to robots.txt:</p>
<pre><code>User-agent: ${esc(b.name)}
Disallow: /</code></pre>`
    : `<p>In robots.txt:</p>
<pre><code>User-agent: ${esc(b.name)}
Disallow: /</code></pre>
<p>On nginx, to refuse it even if it ignores robots.txt:</p>
<pre><code>if ($http_user_agent ~* "${esc(tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s")).join("|"))}") { return 403; }</code></pre>`;
  const title = `${b.name}: ${b.operator}'s ${purpose.label.toLowerCase()} bot | Known AI Bots`;
  return page({
    title,
    description: `${b.name} is run by ${b.operator} and ${purpose.text}. Whether it obeys robots.txt, how to block it, and how to verify it's real.`,
    path: `/bots/${slug(b.name)}.html`,
    body: `
<p class="crumbs"><a href="${BASE}/">Known AI Bots</a> › <a href="${BASE}/#list">List</a></p>
<h1>${esc(b.name)}</h1>
<p class="lead">${esc(b.name)} is run by <strong>${esc(b.operator)}</strong>. It ${purpose.text}.</p>
${b.notes ? `<p class="note">${esc(b.notes)}</p>` : ""}
<dl class="facts">
  <dt>Operator</dt><dd>${esc(b.operator)}</dd>
  <dt>Purpose</dt><dd><span class="pill ${b.purpose}">${purpose.label}</span></dd>
  <dt>Obeys robots.txt</dt><dd>${b.respectsRobotsTxt ? ROBOTS[b.respectsRobotsTxt] : "Not stated by the operator."}</dd>
  <dt>${b.robotsTxtOnly ? "Token" : "User-Agent contains"}</dt><dd>${tokens.map((t) => `<code>${esc(t)}</code>`).join(", ")}</dd>
  <dt>Documentation</dt><dd>${b.docs ? `<a href="${esc(b.docs)}">${esc(b.docs)}</a>` : "No official documentation found."}</dd>
  ${b.verified ? `<dt>Last checked</dt><dd>${esc(b.verified)}</dd>` : ""}
</dl>
<h2>How to block ${esc(b.name)}</h2>
${block}
${b.robotsTxtOnly ? "" : `<h2>How to verify ${esc(b.name)}</h2>\n${signed}${b.ipRanges || b.reverseDns?.length || !signed ? verify : ""}`}
<p class="muted">Something wrong or out of date? <a href="${REPO}/issues/new?title=${encodeURIComponent(`Correction: ${b.name}`)}">Report it</a>.</p>
`,
  });
};

const css = `:root{--bg:#fbfbfa;--fg:#1d1d1f;--muted:#5f6368;--card:#fff;--line:#e3e3e0;--accent:#2457d6;--training:#b3261e;--search:#1e7a3c;--user:#7a4e00;--other:#5c5c66;--code:#f2f2ef}
@media (prefers-color-scheme:dark){:root{--bg:#121214;--fg:#ececef;--muted:#a1a1aa;--card:#1b1b1f;--line:#2e2e34;--accent:#8ab4ff;--training:#ff8a80;--search:#7fd69a;--user:#f2c062;--other:#b4b4bd;--code:#242429}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--accent)}.wrap{max-width:960px;margin:0 auto;padding:0 16px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:6px 10px;z-index:9}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.top{border-bottom:1px solid var(--line);background:var(--card)}.top .wrap{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;justify-content:space-between;padding-top:12px;padding-bottom:12px}
.brand{font-weight:700;text-decoration:none;color:var(--fg);display:inline-flex;align-items:center;gap:8px}nav{display:flex;flex-wrap:wrap;gap:14px}nav a{text-decoration:none}
h1{font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.2;margin:32px 0 8px}h2{margin:0 0 8px;font-size:1.35rem}
.lead{font-size:1.15rem;margin:0 0 16px}.muted{color:var(--muted)}
.hero{padding:16px 0 8px}.stats{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin:16px 0}
.stats li{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 14px}.stats span{display:block;font-size:1.4rem;font-weight:700}
section{margin:28px 0}.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:18px}
textarea,input[type=search]{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg)}
textarea{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9rem}
.result{min-height:1.6em;margin:10px 0 0;font-weight:600}
.filters{display:grid;gap:10px;margin-bottom:12px}.chips{display:flex;flex-wrap:wrap;gap:8px}
button{font:inherit;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:999px;padding:6px 14px}
button[aria-pressed=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}#copy{border-radius:8px}
.table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--card)}
table{border-collapse:collapse;width:100%;font-size:.95rem}th,td{text-align:left;padding:9px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
th{font-size:.85rem;color:var(--muted);font-weight:600}tr:last-child td{border-bottom:0}
.pill{display:inline-block;font-size:.8rem;font-weight:600;padding:1px 9px;border-radius:999px;border:1px solid currentColor}
.pill.training{color:var(--training)}.pill.search{color:var(--search)}.pill.user{color:var(--user)}.pill.other{color:var(--other)}
.tag{font-size:.75rem;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:0 6px}
.checks{display:grid;gap:8px;margin:10px 0 12px}.checks label{display:block}
pre{background:var(--code);border-radius:8px;padding:12px;overflow-x:auto;font-size:.88rem}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
:not(pre)>code{background:var(--code);padding:1px 5px;border-radius:5px;font-size:.9em}
.note{border-left:3px solid var(--accent);padding:4px 12px;margin:0 0 16px;background:var(--card)}
.crumbs{margin:24px 0 0;font-size:.9rem}.facts{display:grid;grid-template-columns:max-content 1fr;gap:8px 18px;margin:16px 0 28px}
.facts dt{color:var(--muted)}.facts dd{margin:0;overflow-wrap:anywhere}
@media (max-width:560px){.facts{grid-template-columns:1fr}.facts dd{margin-bottom:8px}}
.foot{border-top:1px solid var(--line);margin-top:48px;padding:18px 0;font-size:.9rem}
`;

const js = `"use strict";
const bots = JSON.parse(document.getElementById("data").textContent);
const esc = (s) => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const LABEL = { training: "AI training", search: "AI search", user: "User fetch", other: "Other AI" };

// Lookup: whole-token, case-insensitive, longest token first (the same rule as the server files).
const byToken = new Map();
for (const b of bots) if (!b.r) for (const t of [b.n.toLowerCase(), ...b.t]) byToken.set(t, b);
const tokens = [...byToken.keys()].sort((a, b) => b.length - a.length).map(esc).join("|");
const pattern = new RegExp("(^|[^a-z0-9])(" + tokens + ")([^a-z0-9]|$)", "i");
const ua = document.getElementById("ua");
const result = document.getElementById("ua-result");
ua.addEventListener("input", () => {
  const text = ua.value.trim();
  if (!text) { result.textContent = ""; return; }
  const m = pattern.exec(text);
  const bot = m && byToken.get(m[2].toLowerCase());
  result.innerHTML = "";
  if (!bot) { result.textContent = "Not a known AI bot."; return; }
  const a = document.createElement("a");
  a.href = "bots/" + slug(bot.n) + ".html";
  a.textContent = bot.n;
  result.append(a, " · " + bot.o + " · " + LABEL[bot.p]);
});

// Search and filter.
const rows = [...document.querySelectorAll("tbody tr")];
const q = document.getElementById("q");
const chips = [...document.querySelectorAll("[data-purpose]").values()].filter((el) => el.tagName === "BUTTON");
let purpose = "";
const apply = () => {
  const text = q.value.trim().toLowerCase();
  let shown = 0;
  for (const r of rows) {
    const ok = (!purpose || r.dataset.purpose === purpose) && (!text || r.dataset.text.includes(text));
    r.hidden = !ok;
    if (ok) shown++;
  }
  document.getElementById("empty").hidden = shown > 0;
};
q.addEventListener("input", apply);
for (const c of chips) c.addEventListener("click", () => {
  purpose = c.dataset.purpose;
  for (const o of chips) o.setAttribute("aria-pressed", String(o === c));
  apply();
});

// robots.txt builder.
const boxes = [...document.querySelectorAll("#robots input[type=checkbox]")];
const outEl = document.getElementById("robots-out");
const build = () => {
  const block = boxes.filter((b) => b.checked).map((b) => b.value);
  const list = bots.filter((b) => block.includes(b.p));
  outEl.textContent = list.length
    ? "# AI bots, from https://ckgiri.github.io/known-ai-bots\\n" + list.map((b) => "User-agent: " + b.n).join("\\n") + "\\nDisallow: /"
    : "# Nothing blocked";
};
for (const b of boxes) b.addEventListener("change", build);
build();
document.getElementById("copy").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText(outEl.textContent); e.target.textContent = "Copied"; }
  catch { e.target.textContent = "Select and copy the text above"; }
  setTimeout(() => (e.target.textContent = "Copy"), 2000);
});
`;

rmSync(join(out, "bots"), { recursive: true, force: true });
mkdirSync(join(out, "bots"), { recursive: true });
writeFileSync(join(out, "index.html"), index);
for (const b of bots) writeFileSync(join(out, "bots", `${slug(b.name)}.html`), botPage(b));
writeFileSync(join(out, "style.css"), css);
writeFileSync(join(out, "app.js"), js);
writeFileSync(join(out, ".nojekyll"), "");
writeFileSync(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", ...bots.map((b) => `/bots/${slug(b.name)}.html`)]
    .map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${data.updated}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
copyFileSync(join(root, "bots.json"), join(out, "bots.json"));
copyFileSync(join(root, "schema.json"), join(out, "schema.json"));
copyFileSync(join(root, "assets", "icon.svg"), join(out, "icon.svg"));
console.log(`Site: ${bots.length + 1} pages written to ${out}`);
