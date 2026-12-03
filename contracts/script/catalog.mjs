import { readFileSync } from "node:fs";
import { getAddress } from "viem";

const catalog = JSON.parse(readFileSync(new URL("../../src/lib/bscCatalog.json", import.meta.url), "utf8"));
export const tokens = catalog.stocks.map((token) => ({ ...token, address: getAddress(token.address) }));
export const officialRegistry = getAddress(catalog.agentId);

if (tokens.length !== 4 || new Set(tokens.map((token) => token.address)).size !== 4) {
  throw new Error("The basket registry requires four distinct catalog addresses.");
}
