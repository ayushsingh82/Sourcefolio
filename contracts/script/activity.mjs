import { decodeFunctionData, getAddress, isAddress, isAddressEqual, parseAbiItem, parseEventLogs } from "viem";
import { basketArtifact, client, requireBsc, verifyRegistry } from "./registry.mjs";

const [target, first, last, opensAt, closesAt] = process.argv.slice(2);
if (!target || !isAddress(target) || !/^\d+$/.test(first ?? "") || !/^\d+$/.test(last ?? "")) {
  throw new Error("Usage: node contracts/script/activity.mjs <contract> <first-block> <last-block> [opens-at-UTC closes-at-UTC]");
}

function utcTime(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value ?? "")) throw new Error("Use a UTC timestamp ending in Z.");
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString().replace(".000", "") !== value) {
    throw new Error(`Invalid UTC timestamp ${value}.`);
  }
  return BigInt(milliseconds / 1000);
}

const inWindow = Boolean(opensAt || closesAt);
const opens = inWindow ? utcTime(opensAt) : null;
const closes = inWindow ? utcTime(closesAt) : null;
if (opens !== null && closes <= opens) throw new Error("The submission window must close after it opens.");

const address = getAddress(target);
const firstBlock = BigInt(first);
const lastBlock = BigInt(last);
const chainId = await requireBsc();
if (firstBlock > lastBlock || lastBlock > await client.getBlockNumber()) throw new Error("Use an existing inclusive block range.");
const anchor = await client.getBlock({ blockNumber: lastBlock });
const artifact = basketArtifact();
await verifyRegistry(address, artifact);
const { abi } = artifact;

const events = [
  parseAbiItem("event BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId)"),
  parseAbiItem("event BasketCopied(uint256 indexed id, address indexed holder)"),
];

const blocks = new Map();
const counts = { published: 0, copied: 0 };
const actors = new Set();
const transactions = [];
const excluded = { outsideWindow: 0, indirectCall: 0 };
const seen = new Set();

async function countLog(log) {
  if (log.blockNumber === null || log.blockHash === null || log.transactionHash === null || log.logIndex === null || log.removed) {
    throw new Error("RPC returned an incomplete or removed event. Retry with a confirmed block range.");
  }
  if (!isAddressEqual(log.address, address)) throw new Error("RPC returned an event from the wrong contract.");
  const key = `${log.transactionHash}:${log.logIndex}`;
  if (seen.has(key)) return;
  seen.add(key);
  const published = log.eventName === "BasketPublished";
  const actor = published ? log.args.author : log.args.holder;

  const blockKey = log.blockHash;
  if (!blocks.has(blockKey)) blocks.set(blockKey, client.getBlock({ blockHash: blockKey }));
  const block = await blocks.get(blockKey);
  if (block.number !== log.blockNumber || block.hash !== log.blockHash) throw new Error("Event and block disagree. Retry the scan.");
  if (opens !== null && (block.timestamp < opens || block.timestamp >= closes)) {
    excluded.outsideWindow++;
    return;
  }

  const [transaction, receipt] = await Promise.all([
    client.getTransaction({ hash: log.transactionHash }),
    client.getTransactionReceipt({ hash: log.transactionHash }),
  ]);
  if (transaction.blockHash !== log.blockHash || receipt.blockHash !== log.blockHash || receipt.status !== "success") {
    throw new Error(`Event and receipt disagree for ${log.transactionHash}. Retry with confirmed blocks.`);
  }
  const matchingLog = parseEventLogs({ abi, eventName: log.eventName, logs: receipt.logs }).find((entry) =>
    entry.logIndex === log.logIndex && isAddressEqual(entry.address, address)
    && entry.args.id === log.args.id
    && (entry.eventName !== "BasketPublished" || entry.args.parentId === log.args.parentId)
    && isAddressEqual(entry.eventName === "BasketPublished" ? entry.args.author : entry.args.holder, actor));
  if (!matchingLog) throw new Error(`Receipt omitted the matching event for ${log.transactionHash}.`);

  if (!transaction.to || !receipt.to || !isAddressEqual(receipt.to, address)
    || !isAddressEqual(transaction.to, address) || !isAddressEqual(transaction.from, actor)
    || !isAddressEqual(receipt.from, actor)) {
    excluded.indirectCall++;
    return;
  }

  const action = decodeFunctionData({ abi, data: transaction.input });
  if (transaction.value !== 0n || action.functionName !== (published ? "publish" : "copy")
    || (!published && action.args[0] !== log.args.id)
    || (published && action.args[3] !== log.args.parentId)) {
    throw new Error(`Transaction input does not match the basket event for ${log.transactionHash}.`);
  }

  actors.add(actor.toLowerCase());
  counts[published ? "published" : "copied"]++;
  transactions.push({
    event: log.eventName,
    holder: actor,
    basket: log.args.id.toString(),
    block: log.blockNumber.toString(),
    blockHash: log.blockHash,
    timestamp: new Date(Number(block.timestamp) * 1000).toISOString(),
    hash: log.transactionHash,
    logIndex: log.logIndex,
  });
}

for (let fromBlock = firstBlock; fromBlock <= lastBlock; fromBlock += 1000n) {
  const end = fromBlock + 999n;
  const logs = await client.getLogs({ address, events, fromBlock, toBlock: end < lastBlock ? end : lastBlock, strict: true });
  // A busy block can have many logs. Bound simultaneous receipt reads.
  for (let index = 0; index < logs.length; index += 8) {
    await Promise.all(logs.slice(index, index + 8).map(countLog));
  }
  blocks.clear();
}

if ((await client.getBlock({ blockNumber: lastBlock })).hash !== anchor.hash) {
  throw new Error("The final block changed during the scan. Retry with confirmed blocks.");
}

transactions.sort((a, b) => a.block === b.block ? a.logIndex - b.logIndex : BigInt(a.block) < BigInt(b.block) ? -1 : 1);
console.log(JSON.stringify({
  chainId,
  contract: address,
  firstBlock: first,
  lastBlock: last,
  lastBlockHash: anchor.hash,
  window: inWindow ? { opensAt, closesAt } : null,
  uniqueHolders: actors.size,
  counts,
  excluded,
  transactions,
}, null, 2));
