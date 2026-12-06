import { readFileSync } from "node:fs";

const token = process.env.X_BEARER_TOKEN?.trim();
if (!token) throw new Error("Set X_BEARER_TOKEN in your local environment before running the check.");

const catalog = JSON.parse(readFileSync(new URL("../src/lib/bscCatalog.json", import.meta.url), "utf8"));
const query = "(" + catalog.stocks.map(({ ticker }) => "$" + ticker).join(" OR ") + ") -is:retweet lang:en";
const endpoint = new URL("https://api.x.com/2/tweets/search/recent");
endpoint.searchParams.set("query", query);
endpoint.searchParams.set("max_results", "10");

let response;
try {
  response = await fetch(endpoint, {
    headers: { Authorization: "Bearer " + token },
    redirect: "error",
    signal: AbortSignal.timeout(7000),
  });
} catch {
  throw new Error("The X recent search endpoint could not be reached.");
}
if (!response.ok) {
  const reasons = {
    401: "Check the bearer token in the X Developer Console.",
    402: "Check the project's API credits.",
    403: "Check the project's access to recent search.",
    429: "Wait for the project's rate limit to reset.",
  };
  throw new Error("X recent search returned HTTP " + response.status + ". " + (reasons[response.status] ?? "Try again later."));
}

const result = await response.json().catch(() => null);
const matchingPosts = result?.meta?.result_count;
if (!Number.isInteger(matchingPosts) || matchingPosts < 0) {
  throw new Error("X recent search returned an unexpected response.");
}
console.log(JSON.stringify({ recentSearch: "ok", matchingPosts }));
