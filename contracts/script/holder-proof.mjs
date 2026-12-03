import { readFileSync } from "node:fs";
import { decodeFunctionData, encodeFunctionData, getAddress, isAddress, isAddressEqual, isHash, parseEventLogs } from "viem";
import { officialRegistry, tokens } from "./catalog.mjs";
import { basketArtifact, client, registryAbi, requireBsc, verifyRegistry } from "./registry.mjs";

function basketId(value, allowZero = false) {
  if (typeof value !== "string" || !/^(0|[1-9]\d{0,77})$/.test(value)) throw new Error("Expected a decimal basket ID.");
  const id = BigInt(value);
  if (id >= 1n << 256n || (!allowZero && id === 0n)) throw new Error("Basket ID is out of range.");
  return id;
}

function actionArgs(action, abi) {
  if (action?.kind === "copy") {
    const id = basketId(action.id);
    return encodeFunctionData({ abi, functionName: "copy", args: [id] });
  }
  if (action?.kind !== "publish" || !Array.isArray(action.positions) ||
    action.positions.length < 1 || action.positions.length > tokens.length ||
    typeof action.title !== "string" || typeof action.note !== "string") {
    throw new Error("Use a publish or copy JSON file in the documented format.");
  }
  const positions = action.positions.map(({ ticker, weightBps, sourcePostId = "0", reason = "" }) => {
    const token = tokens.find((entry) => entry.ticker === ticker);
    if (!token || !Number.isInteger(weightBps) || weightBps < 1 || weightBps > 10_000
      || typeof sourcePostId !== "string" || !/^(0|[1-9]\d{0,19})$/.test(sourcePostId)
      || BigInt(sourcePostId) >= 1n << 64n || typeof reason !== "string") {
      throw new Error(`Invalid position in the action file (${ticker}).`);
    }
    return { token: token.address, weightBps, sourcePostId: BigInt(sourcePostId), reason };
  });
  return encodeFunctionData({ abi, functionName: "publish",
    args: [positions, action.title, action.note, basketId(action.parentId ?? "0", true)] });
}

const [target, member, file, hash] = process.argv.slice(2);
if (!target || !member || !isAddress(target) || !isAddress(member) || !file || (hash && !isHash(hash))) {
  throw new Error("Usage: node contracts/script/holder-proof.mjs <contract> <holder> <action.json> [transaction-hash]");
}
const to = getAddress(target);
const from = getAddress(member);
const action = JSON.parse(readFileSync(file, "utf8"));
const artifact = basketArtifact();
const { abi } = artifact;
const data = actionArgs(action, abi);
const chainId = await requireBsc();
await verifyRegistry(to, artifact);

if (!hash) {
  const balance = await client.readContract({ address: officialRegistry, abi: registryAbi, functionName: "balanceOf", args: [from] });
  if (balance === 0n) throw new Error("The proposed sender does not hold an Agent ID.");
  const gas = await client.estimateGas({ account: from, to, data, value: 0n });
  console.log(JSON.stringify({ chainId, from, to, value: "0", inputData: data, estimatedGas: gas.toString(), action }, null, 2));
} else {
  const [transaction, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash }),
  ]);
  if (receipt.status !== "success" || receipt.blockHash !== transaction.blockHash || !transaction.to || !receipt.to
    || !isAddressEqual(transaction.to, to) || !isAddressEqual(receipt.to, to) || !isAddressEqual(transaction.from, from) || !isAddressEqual(receipt.from, from)
    || transaction.value !== 0n || transaction.input.toLowerCase() !== data.toLowerCase()) {
    throw new Error("The successful receipt must match the exact approved sender, target, zero value and calldata.");
  }

  const decoded = decodeFunctionData({ abi, data });
  const written = parseEventLogs({ abi, logs: receipt.logs, eventName: action.kind === "publish" ? "BasketPublished" : "BasketCopied" })
    .filter((log) => isAddressEqual(log.address, to) && (log.eventName === "BasketPublished"
      ? isAddressEqual(log.args.author, from) && log.args.parentId === decoded.args[3]
      : isAddressEqual(log.args.holder, from) && log.args.id === decoded.args[0]));
  if (written.length !== 1) throw new Error("Expected one matching basket event in the receipt.");
  const block = await client.getBlock({ blockHash: receipt.blockHash });
  if (block.number !== receipt.blockNumber || block.hash !== receipt.blockHash) throw new Error("Receipt and block disagree.");
  const event = written[0];
  console.log(JSON.stringify({
    chainId, from, to, hash: receipt.transactionHash, block: receipt.blockNumber.toString(), blockHash: receipt.blockHash,
    timestamp: new Date(Number(block.timestamp) * 1000).toISOString(),
    event: event.eventName, logIndex: event.logIndex, basket: event.args.id.toString(),
  }, null, 2));
}
