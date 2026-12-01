// Builds the ready-to-use files from bots.json:
//   robots.txt                   blocks every AI bot
//   robots-training.txt          blocks AI training only, keeps AI search and user fetches
//   .htaccess                    Apache (mod_rewrite)
//   nginx-block-ai-bots.conf     nginx map; then `if ($ai_bot) { return 403; }`
//   Caddyfile                    Caddy matcher
//   cloudflare-expression.txt    Cloudflare WAF custom rule (one expression per line if split)
// and the table of bots in README.md.
//   node scripts/build.mjs           write the files
//   node scripts/build.mjs --check   fail if any file is out of date (used in CI)
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (f) => {
  try {
    return readFileSync(new URL(f, root), "utf8");
  } catch {
    return "";
  }
};
const data = JSON.parse(read("bots.json"));
const bots = data.bots;
const check = process.argv.includes("--check");

const HEADER = (comment, what) =>
  `${comment} Known AI Bots (https://github.com/known-ai-bots/known-ai-bots), updated ${data.updated}\n${comment} ${what}\n`;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// User-Agent tokens of bots that send one, longest first so longer names win.
const tokensOf = (list) =>
  list
    .filter((b) => !b.robotsTxtOnly)
    .flatMap((b) => [b.name.toLowerCase(), ...(b.userAgentTokens ?? [])])
    .sort((a, b) => b.length - a.length || a.localeCompare(b));
// Whole-token match without lookbehind, so it works in RE2 (Caddy) and PCRE (Apache, nginx).
const regex = (tokens, space) => `(^|[^a-z0-9])(${tokens.map((t) => escapeRegex(t).replace(/ /g, space)).join("|")})([^a-z0-9]|$)`;

const robots = (list, what) => `${HEADER("#", what)}${list.map((b) => `User-agent: ${b.name}`).join("\n")}\nDisallow: /\n`;

const training = bots.filter((b) => b.purpose === "training");
const all = tokensOf(bots);

const cloudflare = () => {
  const checks = all.map((t) => `(lower(http.user_agent) contains "${t.replace(/["\\]/g, "\\$&")}")`);
  const rules = [];
  let current = "";
  for (const c of checks) {
    const next = current ? `${current} or ${c}` : c;
    if (next.length > 4096 && current) {
      rules.push(current);
      current = c;
    } else current = next;
  }
  if (current) rules.push(current);
  return `${rules.join("\n")}\n`;
};

const PURPOSE = { training: "AI training", search: "AI search", user: "User fetch", other: "Other AI" };
const table = () => {
  const rows = [...bots]
    .sort((a, b) => a.operator.localeCompare(b.operator) || a.name.localeCompare(b.name))
    .map((b) => {
      const verify = b.ipRanges ? "IP ranges" : b.reverseDns?.length ? "reverse DNS" : "";
      const name = b.docs ? `[${b.name}](${b.docs})` : b.name;
      const robots = { yes: "yes", no: "no", partial: "partly" }[b.respectsRobotsTxt] ?? "";
      return `| ${name} | ${b.operator} | ${PURPOSE[b.purpose]} | ${robots} | ${verify} | ${b.robotsTxtOnly ? "robots.txt only" : ""} |`;
    });
  return [
    "<!-- bots:start -->",
    `**${bots.length} bots**, updated ${data.updated}. ${bots.filter((b) => b.docs).length} link to the operator's own documentation; the others are marked as undocumented.`,
    "",
    "| Bot | Operator | Purpose | Obeys robots.txt | Verify by | Notes |",
    "|---|---|---|---|---|---|",
    ...rows,
    "<!-- bots:end -->",
  ].join("\n");
};

const readme = read("README.md");
const start = readme.indexOf("<!-- bots:start -->");
const end = readme.indexOf("<!-- bots:end -->");
if (start === -1 || end === -1) throw new Error("README.md needs <!-- bots:start --> and <!-- bots:end --> markers");

const files = {
  "robots.txt": robots(bots, "Blocks every AI bot."),
  "robots-training.txt": robots(training, "Blocks AI training only. AI search bots and user fetches can still read the site."),
  ".htaccess": `${HEADER("#", "Answers AI bots with 403 Forbidden. Needs mod_rewrite.")}<IfModule mod_rewrite.c>\n    RewriteEngine On\n    RewriteCond %{HTTP_USER_AGENT} ${regex(all, "\\s")} [NC]\n    RewriteRule ^ - [F,L]\n</IfModule>\n`,
  "nginx-block-ai-bots.conf": `${HEADER("#", "Put this in the http block, then add `if ($ai_bot) { return 403; }` to a server or location.")}map $http_user_agent $ai_bot {\n    default 0;\n    "~*${regex(all, "\\s")}" 1;\n}\n`,
  Caddyfile: `${HEADER("#", "Paste inside a site block. Answers AI bots with 403.")}@aibots header_regexp User-Agent "(?i)${regex(all, " ")}"\nrespond @aibots 403\n`,
  "cloudflare-expression.txt": cloudflare(),
  "README.md": readme.slice(0, start) + table() + readme.slice(end + "<!-- bots:end -->".length),
};

const stale = [];
for (const [file, content] of Object.entries(files)) {
  if (read(file) === content) continue;
  if (check) stale.push(file);
  else writeFileSync(new URL(file, root), content);
}
if (check && stale.length) {
  console.error(`Out of date: ${stale.join(", ")}. Run: node scripts/build.mjs`);
  process.exit(1);
}
console.log(check ? "All generated files are up to date." : `Built ${Object.keys(files).length} files from ${bots.length} bots.`);
