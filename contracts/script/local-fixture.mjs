import { readFileSync } from "node:fs";
import { createPublicClient, createWalletClient, http } from "viem";
import { bsc } from "viem/chains";
import { tokens } from "./catalog.mjs";

const url = process.argv.slice(2).find((option) => option !== "--seed") ?? "http://127.0.0.1:8545";
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/.test(url)) throw new Error("Use a loopback Anvil URL.");

const transport = http(url);
const client = createPublicClient({ chain: bsc, transport });
const wallet = createWalletClient({ chain: bsc, transport });
const version = await client.request({ method: "web3_clientVersion" });
if (!version.toLowerCase().startsWith("anvil/") || await client.getChainId() !== bsc.id) {
  throw new Error("Run Anvil with --chain-id 56.");
}

function artifact(name) {
  return JSON.parse(readFileSync(new URL(`../out/${name}.sol/${name}.json`, import.meta.url), "utf8"));
}

async function deploy(name, args) {
  const { abi, bytecode } = artifact(name);
  const hash = await wallet.deployContract({ account: first, abi, bytecode: bytecode.object, args });
  const receipt = await client.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success" || !receipt.contractAddress) throw new Error(`Could not deploy ${name}.`);
  return receipt.contractAddress;
}

const [first, second] = await wallet.getAddresses();
if (!first || !second) throw new Error("Start Anvil with two unlocked disposable accounts.");
const registry = await deploy("MockAgentId", []);
for (const holder of [first, second]) {
  const hash = await wallet.writeContract({
    account: first,
    address: registry,
    abi: artifact("MockAgentId").abi,
    functionName: "setHolder",
    args: [holder, true],
  });
  if ((await client.waitForTransactionReceipt({ hash })).status !== "success") throw new Error("Could not set mock eligibility.");
}

const addresses = tokens.map((token) => token.address);
const baskets = await deploy("AgentBaskets", [registry, addresses]);

if (process.argv.includes("--seed")) {
  const abi = artifact("AgentBaskets").abi;
  const positions = [
    { token: addresses[0], weightBps: 6000, sourcePostId: 123n, reason: "Local fixture rationale for NVIDIA." },
    { token: addresses[3], weightBps: 4000, sourcePostId: 456n, reason: "Local fixture rationale for Amazon." },
  ];
  const publish = await wallet.writeContract({
    account: first, address: baskets, abi, functionName: "publish",
    args: [positions, "Local AI infrastructure fixture", "Anvil fixture with synthetic source IDs.", 0n],
  });
  if ((await client.waitForTransactionReceipt({ hash: publish })).status !== "success") throw new Error("Fixture publish failed.");
  const copy = await wallet.writeContract({
    account: second, address: baskets, abi, functionName: "copy", args: [1n],
  });
  if ((await client.waitForTransactionReceipt({ hash: copy })).status !== "success") throw new Error("Fixture copy failed.");
}

console.log(`NEXT_PUBLIC_BSC_RPC_URL=${url}
NEXT_PUBLIC_LOCAL_AGENT_ID_ADDRESS=${registry}
NEXT_PUBLIC_BASKETS_ADDRESS=${baskets}
DEMO_MODE=1`);
