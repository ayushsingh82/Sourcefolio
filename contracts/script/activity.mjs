import { createPublicClient, getAddress, http, isAddress, isAddressEqual, parseAbiItem } from "viem";
import { bsc } from "viem/chains";
import { officialRegistry } from "./catalog.mjs";

const [target, first, last] = process.argv.slice(2);
if (!target || !isAddress(target) || !/^\d+$/.test(first ?? "") || !/^\d+$/.test(last ?? "")) {
  throw new Error("Usage: node contracts/script/activity.mjs <contract> <first-block> <last-block>");
}
const address = getAddress(target);
const firstBlock = BigInt(first);
const lastBlock = BigInt(last);
const client = createPublicClient({ chain: bsc, transport: http(process.env.BSC_RPC_URL, { timeout: 15000 }) });
if (await client.getChainId() !== bsc.id) throw new Error("Use a BNB Smart Chain RPC.");
if (firstBlock > lastBlock || lastBlock > await client.getBlockNumber()) throw new Error("Use an existing inclusive block range.");

const registry = await client.readContract({
  address,
  abi: [parseAbiItem("function agentId() view returns (address)")],
  functionName: "agentId",
});
if (!isAddressEqual(registry, officialRegistry)) {
  throw new Error("The target does not use the official Agent ID registry.");
}

const events = [
  parseAbiItem("event BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId)"),
  parseAbiItem("event BasketCopied(uint256 indexed id, address indexed holder)"),
];
const actors = new Set();
const transactions = [];
for (let fromBlock = firstBlock; fromBlock <= lastBlock; fromBlock += 1000n) {
  const end = fromBlock + 999n;
  const logs = await client.getLogs({ address, events, fromBlock, toBlock: end < lastBlock ? end : lastBlock, strict: true });
  for (const log of logs) {
    const actor = log.eventName === "BasketPublished" ? log.args.author : log.args.holder;
    actors.add(actor.toLowerCase());
    transactions.push({
      event: log.eventName,
      holder: actor,
      basket: log.args.id.toString(),
      block: log.blockNumber.toString(),
      hash: log.transactionHash,
    });
  }
}
console.log(JSON.stringify({
  chainId: bsc.id,
  contract: address,
  firstBlock: first,
  lastBlock: last,
  uniqueHolders: actors.size,
  transactions,
}, null, 2));
