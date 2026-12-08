import { getAddress, isAddress, isAddressEqual, parseAbi, type Address } from "viem";
import { bsc } from "viem/chains";
import { BSC_CATALOG, BSC_EXPLORER_ORIGIN, BSC_MAINNET_BASKETS_ADDRESS } from "@/lib/constant";

export { basketsAbi } from "@/lib/agentBasketsAbi";
export const chain = bsc;
export const writesPaused = process.env.NEXT_PUBLIC_WRITES_PAUSED === "1";
export const rpcUrl = process.env.NEXT_PUBLIC_BSC_RPC_URL;
const localRpc = /^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/.test(rpcUrl ?? "");
export function canUseProjectWallet(target: Address): boolean {
  return !localRpc && !writesPaused && isAddressEqual(target, BSC_MAINNET_BASKETS_ADDRESS);
}
const localRegistry = process.env.NEXT_PUBLIC_LOCAL_AGENT_ID_ADDRESS;
export const AGENT_ID_ADDRESS = localRpc && localRegistry && isAddress(localRegistry)
  ? getAddress(localRegistry)
  : getAddress(BSC_CATALOG.agentId);
export const agentIdAbi = parseAbi(["function balanceOf(address holder) view returns (uint256)"]);

function configuredAddress(value: string | undefined): Address | undefined {
  return value && isAddress(value, { strict: false }) ? getAddress(value) : undefined;
}

export const BASKETS_ADDRESS = configuredAddress(process.env.NEXT_PUBLIC_BASKETS_ADDRESS)
  ?? (localRpc ? undefined : BSC_MAINNET_BASKETS_ADDRESS);
const readableContracts = (process.env.NEXT_PUBLIC_READABLE_BASKETS_ADDRESSES ?? "")
  .split(",").flatMap((entry) => configuredAddress(entry.trim()) ?? []);
export function configuredBasket(value: string): Address | undefined {
  const address = configuredAddress(value);
  return address && (address === BASKETS_ADDRESS || readableContracts.includes(address)) ? address : undefined;
}

export function parseBasketId(value: string): bigint | null {
  if (!/^[1-9][0-9]{0,77}$/.test(value)) return null;
  const id = BigInt(value);
  return id < 1n << 256n ? id : null;
}

export const basketPath = (address: string, id: bigint | string) => `/basket/${address.toLowerCase()}/${id}`;
export const explorerTx = (hash: string) => localRpc ? null : `${BSC_EXPLORER_ORIGIN}/tx/${hash}`;
