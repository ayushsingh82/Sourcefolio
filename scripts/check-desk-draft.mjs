import { parseArgs } from "node:util";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

const { values, positionals } = parseArgs({ options: { live: { type: "boolean" } }, allowPositionals: true });
if (positionals.length !== 1) {
  throw new Error("Usage: node scripts/check-desk-draft.mjs <site-origin> [--live]");
}

const origin = new URL(positionals[0]);
const loopback = ["127.0.0.1", "[::1]", "localhost"].includes(origin.hostname);
if ((origin.protocol !== "https:" && !(loopback && origin.protocol === "http:"))
  || origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
  throw new Error("Use the HTTPS site origin or an HTTP loopback origin.");
}

const live = values.live === true;
const source = live ? "agent" : "sample";
const catalog = JSON.parse(readFileSync(new URL("../src/lib/bscCatalog.json", import.meta.url), "utf8"));
const allowed = new Set(catalog.stocks.map(({ ticker }) => ticker));

async function json(path, options) {
  const response = await fetch(new URL(path, origin), {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw new Error(path.split("?")[0] + " returned HTTP " + response.status + ".");
  return response.json();
}

const started = performance.now();
const feed = await json("/api/desk?mode=cashtags" + (live ? "" : "&demo=1"));
if (feed?.sample !== !live || (live && feed?.status !== "ok") || !Array.isArray(feed?.posts)) {
  throw new Error(live ? "The Desk did not return a live X feed." : "The Desk did not return an explicitly labelled sample feed.");
}

const sources = new Map(feed.posts
  .filter((post) => typeof post?.id === "string" && Array.isArray(post?.tickers)
    && post.tickers.some((ticker) => allowed.has(ticker))
    && (live
      ? /^x:[1-9][0-9]{0,19}$/.test(post.id) && post.url === "https://x.com/i/web/status/" + post.id.slice(2)
      : /^sample:[1-9][0-9]?$/.test(post.id)))
  .slice(0, 20)
  .map((post) => [post.id, post]));
if (sources.size === 0) throw new Error("The feed did not return any usable bStocks posts. No draft was requested.");

const draftStarted = performance.now();
const { draft } = await json("/api/draft-basket", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ mode: "cashtags", handles: [], postIds: [...sources.keys()], sample: !live }),
});

if (draft?.source !== source || !Array.isArray(draft.items) || !Array.isArray(draft.reasons)
  || draft.items.length === 0 || draft.items.length > allowed.size || draft.reasons.length !== draft.items.length) {
  throw new Error("The draft did not match the expected source and basket shape.");
}
const seen = new Set();
let weight = 0;
for (const item of draft.items) {
  if (!allowed.has(item?.ticker) || seen.has(item.ticker)
    || !Number.isInteger(item.pct) || item.pct <= 0 || item.pct > 100) {
    throw new Error("The draft includes an unsupported ticker, duplicate ticker or invalid weight.");
  }
  seen.add(item.ticker);
  weight += item.pct;
  const reason = draft.reasons.find((entry) => entry?.ticker === item.ticker);
  const post = sources.get(reason?.postId);
  if (!post || !post.tickers.includes(item.ticker) || reason.postUrl !== post.url
    || typeof reason.why !== "string" || !reason.why.trim()) {
    throw new Error("A draft reason did not match a selected source post.");
  }
}
if (weight !== 100) throw new Error("The draft weights do not total 100%.");

console.log(JSON.stringify({
  mode: live ? "live" : "sample",
  selectedPosts: sources.size,
  positions: draft.items.length,
  totalWeightPct: weight,
  feedAndDraftMs: Math.round(performance.now() - started),
  draftMs: Math.round(performance.now() - draftStarted),
}, null, 2));
