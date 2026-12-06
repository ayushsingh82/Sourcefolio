import { parseArgs } from "node:util";
import { getAddress, isAddress, parseAbi } from "viem";
import { officialRegistry, tokens } from "./catalog.mjs";

import { basketArtifact, client, registryAbi, requireBsc, verifyRegistry } from "./registry.mjs";

const tokenAbi = parseAbi(["function symbol() view returns (string)", "function decimals() view returns (uint8)"]);
const { values, positionals } = parseArgs({ options: { holder: { type: "string" } }, allowPositionals: true });
const [target, positionalHolder] = positionals;
if (positionals.length > 2 || (values.holder !== undefined && positionalHolder !== undefined)) {
  throw new Error("Use preflight.mjs [contract] [--holder address] or preflight.mjs contract address.");
}
const holder = values.holder ?? positionalHolder;
if (target && !isAddress(target)) throw new Error("Expected a basket registry address.");
if (holder !== undefined && !isAddress(holder)) throw new Error("Expected a valid holder address.");

const chainId = await requireBsc();
const recorded = await Promise.all(tokens.map(async (token) => {
  const options = { address: token.address, abi: tokenAbi };
  const [symbol, decimals] = await Promise.all([
    client.readContract({ ...options, functionName: "symbol" }),
    client.readContract({ ...options, functionName: "decimals" }),
  ]);
  if (symbol !== `${token.ticker}B` || decimals !== token.decimals) throw new Error(`Unexpected token metadata for ${token.ticker}.`);
  return { address: token.address, symbol, decimals };
}));

const balance = await client.readContract({
  address: officialRegistry,
  abi: registryAbi,
  functionName: "balanceOf",
  args: [holder ?? "0x000000000000000000000000000000000000dEaD"],
});
if (holder && balance === 0n) throw new Error("The specified holder's address has no Agent ID.");
if (target) await verifyRegistry(getAddress(target), basketArtifact());

console.log(JSON.stringify({ chainId, registry: officialRegistry, tokens: recorded, deployment: target ?? null, holderBalance: holder ? balance.toString() : undefined }, null, 2));
