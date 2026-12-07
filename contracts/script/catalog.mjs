import { BSC_CATALOG } from "../../src/lib/constant.ts";
import { getAddress } from "viem";

export const tokens = BSC_CATALOG.stocks.map((token) => ({ ...token, address: getAddress(token.address) }));
export const officialRegistry = getAddress(BSC_CATALOG.agentId);

if (tokens.length !== 4 || new Set(tokens.map((token) => token.address)).size !== 4) {
  throw new Error("The basket registry requires four distinct catalog addresses.");
}
