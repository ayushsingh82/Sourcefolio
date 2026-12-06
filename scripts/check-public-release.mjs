import { BSC_EXPLORER_ORIGIN } from "../src/lib/constant.ts";
import { parseArgs } from "node:util";
import { isAddressEqual, isHash } from "viem";

const { values, positionals } = parseArgs({ options: { local: { type: "boolean" } }, allowPositionals: true });
if (positionals.length !== 1) {
  throw new Error("Usage: node scripts/check-public-release.mjs <published basket URL> [--local]");
}

const pageUrl = new URL(positionals[0]);
const route = pageUrl.pathname.match(/^\/basket\/(0x[\da-fA-F]{40})\/([1-9][0-9]{0,77})$/);
const loopback = ["127.0.0.1", "::1", "[::1]", "localhost"].includes(pageUrl.hostname);
if (!route || pageUrl.username || pageUrl.password || pageUrl.search || pageUrl.hash
  || (values.local ? !loopback || !["http:", "https:"].includes(pageUrl.protocol) : loopback || pageUrl.protocol !== "https:")) {
  throw new Error("Use a canonical HTTPS basket URL, or a loopback basket URL with --local.");
}
const [, expectedAddress, expectedId] = route;

async function read(url, type) {
  const response = await fetch(url, {
    headers: { "user-agent": "Twitterbot/1.0", accept: type },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(url.pathname + " returned HTTP " + response.status + ".");
  if (!response.headers.get("content-type")?.includes(type)) {
    throw new Error(url.pathname + " returned the wrong content type.");
  }
  return response;
}

const apiUrl = new URL("/api/baskets/" + expectedAddress + "/" + expectedId, pageUrl);
const [page, api] = await Promise.all([read(pageUrl, "text/html"), read(apiUrl, "application/json")]);
const [html, basket] = await Promise.all([page.text(), api.json()]);
if (!basket || typeof basket.address !== "string" || !isAddressEqual(basket.address, expectedAddress)
  || basket.id !== expectedId || typeof basket.title !== "string" || !basket.title.trim()) {
  throw new Error("The basket API did not return the requested publication.");
}
if (!Array.isArray(basket.positions) || basket.positions.length < 1 || basket.positions.length > 4
  || !basket.positions.every((position) => Number.isFinite(position?.pct) && position.pct > 0)
  || basket.positions.reduce((total, position) => total + Math.round(position.pct * 100), 0) !== 10_000) {
  throw new Error("The published allocation must have 1–4 positions with weights totaling 100%.");
}
if (typeof basket.transaction !== "string" || !isHash(basket.transaction)) {
  throw new Error("The basket API could not resolve a publication receipt. Check that the BSC RPC supports eth_getLogs.");
}
const receipt = BSC_EXPLORER_ORIGIN + "/tx/" + basket.transaction;
if (!html.includes("Allocation and sources") || !html.includes(values.local ? basket.transaction : receipt)) {
  throw new Error("The signed-out page did not show the allocation and publication receipt.");
}

const image = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1];
const imageUrl = image && new URL(image.replaceAll("&amp;", "&"));
if (!imageUrl || imageUrl.origin !== pageUrl.origin || imageUrl.username || imageUrl.password
  || imageUrl.pathname !== pageUrl.pathname + "/opengraph-image") {
  throw new Error("The share image must use the basket's public origin and path. Check SITE_URL.");
}
const png = Buffer.from(await (await read(imageUrl, "image/png")).arrayBuffer());
if (png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
  throw new Error("The share image response is not a valid PNG.");
}

console.log(JSON.stringify({
  mode: values.local ? "local" : "public",
  publicBasket: pageUrl.href,
  positions: basket.positions.length,
  transaction: basket.transaction,
  shareImage: imageUrl.href,
}, null, 2));
