import { readFileSync } from "node:fs";
import { createPublicClient, http, isAddressEqual, pad, parseAbi } from "viem";
import { bsc } from "viem/chains";
import { BSC_MAINNET_BASKETS_ADDRESS, BSC_MAINNET_BASKETS_METADATA_HASH } from "../../src/lib/constant.ts";
import { officialRegistry, tokens } from "./catalog.mjs";

export const client = createPublicClient({
  chain: bsc,
  transport: http(process.env.BSC_RPC_URL, { timeout: 12000, retryCount: 1, batch: true }),
});

export const registryAbi = parseAbi(["function balanceOf(address holder) view returns (uint256)"]);

export function basketArtifact() {
  try {
    return JSON.parse(readFileSync(new URL("../out/AgentBaskets.sol/AgentBaskets.json", import.meta.url), "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    throw new Error("Build the registry first with pnpm contracts:abi.");
  }
}

export async function requireBsc() {
  const chainId = await client.getChainId();
  if (chainId !== bsc.id) throw new Error(`Expected BNB Smart Chain (${bsc.id}), received ${chainId}.`);
  return chainId;
}

export function releaseBytecode(bytecode, address) {
  if (!isAddressEqual(address, BSC_MAINNET_BASKETS_ADDRESS)) return bytecode;
  // Remix compiled from contracts/src instead of Foundry's src, changing the IPFS metadata hash.
  return bytecode.replace(/(a2646970667358221220)[0-9a-f]{64}(64736f6c63430008180033)$/i,
    (_, prefix, suffix) => prefix + BSC_MAINNET_BASKETS_METADATA_HASH + suffix);
}

export async function verifyRegistry(address, artifact) {
  // At present AgentBaskets has one immutable value, the Agent ID registry address.
  const immutable = Object.values(artifact.deployedBytecode.immutableReferences ?? {});
  if (immutable.length !== 1 || !immutable[0].length || immutable[0].some(({ length }) => length !== 32)) {
    throw new Error("The artifact's immutable layout changed. Review bytecode matching before releasing.");
  }
  const registryWord = pad(officialRegistry, { size: 32 }).slice(2);
  let expected = artifact.deployedBytecode.object;
  for (const { start, length } of immutable[0]) {
    const offset = 2 + start * 2;
    expected = expected.slice(0, offset) + registryWord + expected.slice(offset + length * 2);
  }

  const code = await client.getCode({ address });
  if (!code || code.toLowerCase() !== releaseBytecode(expected, address).toLowerCase()) {
    throw new Error("Deployed bytecode does not match this AgentBaskets build and the official registry.");
  }

  const { abi } = artifact;
  const [registry, ...support] = await Promise.all([
    client.readContract({ address, abi, functionName: "agentId" }),
    ...tokens.map((token) => client.readContract({
      address, abi, functionName: "supported", args: [token.address],
    })),
  ]);
  if (!isAddressEqual(registry, officialRegistry) || support.some((supported) => !supported)) {
    throw new Error("Deployed registry or catalog does not match the release configuration.");
  }
}
