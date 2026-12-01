// Checks bots.json: every field against schema.json's rules, no duplicate names or tokens,
// and a correct count. Exits with code 1 and a list of problems if anything is wrong.
//   node scripts/validate.mjs
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../bots.json", import.meta.url), "utf8"));
const PURPOSES = ["training", "search", "user", "other"];
const FIELDS = ["name", "operator", "purpose", "robotsTxtOnly", "userAgentTokens", "ipRanges", "reverseDns", "docs", "respectsRobotsTxt", "verified", "signatureAgent", "notes"];
const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

const isUrl = (s) => {
  try {
    return ["https:", "http:"].includes(new URL(s).protocol);
  } catch {
    return false;
  }
};

if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated ?? "")) fail("updated", "must be a date like 2026-12-02");
if (!Array.isArray(data.bots)) fail("bots", "must be a list");
if (data.count !== data.bots?.length) fail("count", `is ${data.count}, but there are ${data.bots?.length} bots`);

const tokens = new Map();
for (const [i, bot] of (data.bots ?? []).entries()) {
  const where = `bots[${i}] ${bot.name ?? "(no name)"}`;
  for (const key of Object.keys(bot)) if (!FIELDS.includes(key)) fail(where, `unknown field "${key}"`);
  if (typeof bot.name !== "string" || !bot.name.trim()) fail(where, "needs a name");
  if (typeof bot.operator !== "string" || !bot.operator.trim()) fail(where, "needs an operator");
  if (!PURPOSES.includes(bot.purpose)) fail(where, `purpose must be one of ${PURPOSES.join(", ")}`);
  if (bot.robotsTxtOnly !== undefined && typeof bot.robotsTxtOnly !== "boolean") fail(where, "robotsTxtOnly must be true or false");
  if (bot.userAgentTokens !== undefined) {
    if (!Array.isArray(bot.userAgentTokens)) fail(where, "userAgentTokens must be a list");
    else for (const t of bot.userAgentTokens) if (!/^[a-z0-9 ._-]+$/.test(t)) fail(where, `token "${t}" must be lowercase letters, digits, spaces, dots, dashes or underscores`);
  }
  if (bot.ipRanges !== undefined && !isUrl(bot.ipRanges)) fail(where, "ipRanges must be a URL");
  if (bot.docs !== undefined && !isUrl(bot.docs)) fail(where, "docs must be a URL");
  if (bot.signatureAgent !== undefined && !isUrl(bot.signatureAgent)) fail(where, "signatureAgent must be a URL");
  if (bot.notes !== undefined && (typeof bot.notes !== "string" || bot.notes.length > 300)) fail(where, "notes must be text of at most 300 characters");
  if (bot.respectsRobotsTxt !== undefined && !["yes", "no", "partial"].includes(bot.respectsRobotsTxt)) fail(where, "respectsRobotsTxt must be yes, no or partial");
  if (bot.verified !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(bot.verified)) fail(where, "verified must be a date like 2026-12-02");
  if (bot.reverseDns !== undefined && (!Array.isArray(bot.reverseDns) || bot.reverseDns.some((d) => !/^[a-z0-9.-]+$/.test(d)))) {
    fail(where, "reverseDns must be a list of hostname suffixes");
  }
  // No two bots may claim the same User-Agent token.
  for (const t of [String(bot.name).toLowerCase(), ...(bot.userAgentTokens ?? [])]) {
    if (tokens.has(t)) fail(where, `token "${t}" is already used by ${tokens.get(t)}`);
    else tokens.set(t, bot.name);
  }
}

if (problems.length) {
  console.error(`bots.json has ${problems.length} problem(s):\n${problems.map((p) => `- ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`bots.json is valid: ${data.bots.length} bots, updated ${data.updated}.`);
