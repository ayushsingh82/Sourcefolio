import { createPublicClient, fallback, http, isAddressEqual, parseAbiItem, type Address, type Hash } from "viem";
import { basketsAbi, chain, rpcUrl } from "@/lib/chain";
import { BSTOCK_BY_ADDRESS } from "@/lib/bstocks";

const primary = http(process.env.BSC_RPC_URL || rpcUrl, { timeout: 7000, retryCount: 0, batch: true });
const backup = process.env.BSC_FALLBACK_RPC_URL;
const rpc = createPublicClient({
  chain,
  transport: backup ? fallback([primary, http(backup, { timeout: 7000, retryCount: 0, batch: true })], { retryCount: 0 }) : primary,
});

const publication = parseAbiItem("event BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId)");

export async function readBasket(address: Address, id: bigint) {
  const nextId = await rpc.readContract({ address, abi: basketsAbi, functionName: "nextId" });
  if (id >= nextId) return null;
  const [record, copyCount] = await Promise.all([
    rpc.readContract({ address, abi: basketsAbi, functionName: "getBasket", args: [id] }),
    rpc.readContract({ address, abi: basketsAbi, functionName: "copyCount", args: [id] }),
  ]);

  // The record stays readable even if the RPC temporarily fails to serve its log.
  let transaction: Hash | null = null;
  try {
    const events = await rpc.getLogs({
      address,
      event: publication,
      args: { id, author: record.author, parentId: record.parentId },
      fromBlock: record.createdBlock,
      toBlock: record.createdBlock,
      strict: true,
    });
    transaction = events.find((event) => isAddressEqual(event.address, address))?.transactionHash ?? null;
  } catch {
    // The publication was already read from the contract above.
  }

  return {
    address,
    id: id.toString(),
    title: record.title,
    note: record.note,
    author: record.author,
    createdAt: Number(record.createdAt),
    parentId: record.parentId.toString(),
    copyCount: copyCount.toString(),
    transaction,
    positions: record.positions.map((position) => ({
      token: position.token,
      ticker: BSTOCK_BY_ADDRESS.get(position.token.toLowerCase())?.ticker ?? null,
      pct: position.weightBps / 100,
      reason: position.reason,
      sourcePostId: position.sourcePostId === 0n ? "" : position.sourcePostId.toString(),
    })),
  };
}

export type PublishedBasket = NonNullable<Awaited<ReturnType<typeof readBasket>>>;

export async function recentBaskets(address: Address, before: bigint | null) {
  const nextId = await rpc.readContract({ address, abi: basketsAbi, functionName: "nextId" });
  const start = before && before < nextId ? before : nextId;
  const count = Number(start > 13n ? 12n : start - 1n);
  const records = await Promise.all(Array.from({ length: count }, (_, index) => readSummary(address, start - BigInt(index + 1))));
  return { records, next: start - BigInt(count) > 1n ? (start - BigInt(count)).toString() : null };
}

async function readSummary(address: Address, id: bigint) {
  const record = await rpc.readContract({ address, abi: basketsAbi, functionName: "getBasket", args: [id] });
  return {
    id: id.toString(),
    title: record.title,
    author: record.author,
    date: new Date(Number(record.createdAt) * 1000).toISOString().slice(0, 10),
    allocation: record.positions.map((position) => ({
      label: BSTOCK_BY_ADDRESS.get(position.token.toLowerCase())?.ticker ?? position.token,
      pct: position.weightBps / 100,
    })),
  };
}

/** Most recent baskets scanned for a holder's own page. Enough for the pilot; switch to an indexer past this. */
export const HOLDER_SCAN_LIMIT = 300;

/** The baskets one wallet published or copied, newest first, from the latest HOLDER_SCAN_LIMIT publications. */
export async function holderBaskets(address: Address, holder: Address) {
  const nextId = await rpc.readContract({ address, abi: basketsAbi, functionName: "nextId" });
  const total = Number(nextId - 1n);
  const scanned = Math.min(total, HOLDER_SCAN_LIMIT);
  const ids = Array.from({ length: scanned }, (_, index) => nextId - BigInt(index + 1));
  const [records, copied] = await Promise.all([
    Promise.all(ids.map((id) => readSummary(address, id))),
    Promise.all(ids.map((id) => rpc.readContract({ address, abi: basketsAbi, functionName: "hasCopied", args: [id, holder] }))),
  ]);
  return {
    published: records.filter((record) => isAddressEqual(record.author as Address, holder)),
    copied: records.filter((_, index) => copied[index]),
    partial: total > scanned,
  };
}
