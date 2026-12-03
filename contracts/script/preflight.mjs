import { createPublicClient, getAddress, http, isAddress, isAddressEqual, parseAbi } from "viem";
import { bsc } from "viem/chains";
import { officialRegistry, tokens } from "./catalog.mjs";

const client = createPublicClient({
  chain: bsc,
  transport: http(process.env.BSC_RPC_URL, { timeout: 10000, retryCount: 1, batch: true }),
});
const chainId = await client.getChainId();
if (chainId !== bsc.id) throw new Error(`Expected chain ${bsc.id}, got ${chainId}.`);

const registryAbi = parseAbi(["function balanceOf(address) view returns (uint256)"]);
const tokenAbi = parseAbi(["function symbol() view returns (string)", "function decimals() view returns (uint8)"]);
const basketAbi = parseAbi(["function agentId() view returns (address)", "function supported(address) view returns (bool)"]);
const [target, holder] = process.argv.slice(2);
if (target && !isAddress(target)) throw new Error("Expected a basket registry address.");
if (holder && !isAddress(holder)) throw new Error("Expected a valid holder address.");

const recorded = await Promise.all(tokens.map(async (token) => {
  const options = { address: token.address, abi: tokenAbi };
  const [symbol, decimals] = await Promise.all([
    client.readContract({ ...options, functionName: "symbol" }),
    client.readContract({ ...options, functionName: "decimals" }),
  ]);
  if (symbol !== `${token.ticker}B` || decimals !== token.decimals) throw new Error(`Unexpected token metadata for ${token.ticker}.`);
  if (target && !await client.readContract({ address: getAddress(target), abi: basketAbi, functionName: "supported", args: [token.address] })) {
    throw new Error(`Registry is missing ${token.ticker}.`);
  }
  return { address: token.address, symbol, decimals };
}));

const balance = await client.readContract({
  address: officialRegistry,
  abi: registryAbi,
  functionName: "balanceOf",
  args: [holder ?? "0x000000000000000000000000000000000000dEaD"],
});
if (holder && balance === 0n) throw new Error("The specified holder's address has no Agent ID.");
if (target) {
  const registry = await client.readContract({ address: getAddress(target), abi: basketAbi, functionName: "agentId" });
  if (!isAddressEqual(registry, officialRegistry)) throw new Error("Target uses the wrong Agent ID registry.");
}

console.log(JSON.stringify({ chainId, registry: officialRegistry, tokens: recorded, deployment: target ?? null, holderBalance: holder ? balance.toString() : undefined }, null, 2));
