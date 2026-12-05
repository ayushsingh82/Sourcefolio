import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { createPublicClient, createWalletClient, decodeAbiParameters, http } from "viem";
import { bsc } from "viem/chains";
import { readFileSync } from "node:fs";
import { officialRegistry, tokens } from "../script/catalog.mjs";

const run = promisify(execFile);

function artifact(name) {
  return JSON.parse(readFileSync(new URL(`../out/${name}.sol/${name}.json`, import.meta.url), "utf8"));
}

test("release checks verify exact wallet actions and count only direct writes in the time window", { timeout: 45_000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "basket-release-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const node = spawn("anvil", ["--chain-id", "56", "--host", "127.0.0.1", "--port", "0"], { env: { ...process.env, NO_COLOR: "1" } });
  t.after(() => node.kill());
  const rpc = await new Promise((resolve, reject) => {
    let output = "";
    node.stderr.on("data", (chunk) => { output += chunk; });
    node.stdout.on("data", (chunk) => {
      output += chunk;
      const match = output.match(/Listening on (127\.0\.0\.1:\d+)/);
      if (match) resolve(`http://${match[1]}`);
    });
    node.once("error", reject);
    node.once("exit", (code) => reject(new Error(`Anvil stopped before startup (code ${code}).`)));
  });
  const chain = createPublicClient({ chain: bsc, transport: http(rpc) });
  const wallet = createWalletClient({ chain: bsc, transport: http(rpc) });
  const [publisher, copier] = await wallet.getAddresses();

  async function script(command, ...args) {
    const { stdout } = await run(process.execPath, [`contracts/script/${command}.mjs`, ...args], {
      env: { ...process.env, BSC_RPC_URL: rpc },
    });
    return JSON.parse(stdout);
  }
  async function mined(hash) {
    const receipt = await chain.waitForTransactionReceipt({ hash });
    assert.equal(receipt.status, "success");
    return receipt;
  }
  const mock = artifact("MockAgentId");
  await chain.request({ method: "anvil_setCode", params: [officialRegistry, mock.deployedBytecode.object] });
  const plan = await script("deployment-plan");
  assert.equal(plan.verification.contract, "src/AgentBaskets.sol:AgentBaskets");
  const basket = artifact("AgentBaskets");
  const constructor = basket.abi.find((item) => item.type === "constructor");
  const catalog = tokens.map(({ address }) => address);
  assert.deepEqual(decodeAbiParameters(constructor.inputs, plan.verification.constructorArguments),
    [officialRegistry, catalog]);
  assert(plan.transaction.data.endsWith(plan.verification.constructorArguments.slice(2)));
  const registry = await mined(await wallet.sendTransaction({ account: publisher, to: undefined, ...plan.transaction, value: 0n }));
  const handoff = await script("deployment-plan", "--receipt", registry.transactionHash);
  assert.equal(handoff.contractAddress.toLowerCase(), registry.contractAddress.toLowerCase());
  assert.equal(handoff.deployer.toLowerCase(), publisher.toLowerCase());
  assert.equal(handoff.deploymentBlock, registry.blockNumber.toString());
  assert.equal(handoff.gasUsed, registry.gasUsed.toString());
  assert.equal(handoff.networkFeeWei, (registry.gasUsed * registry.effectiveGasPrice).toString());
  assert.deepEqual(handoff.verification, plan.verification);

  const forwarding = artifact("ForwardCopy");
  const forwarder = await mined(await wallet.deployContract({ account: publisher, abi: forwarding.abi, bytecode: forwarding.bytecode.object }));
  const reordered = await mined(await wallet.deployContract({
    account: publisher, abi: basket.abi, bytecode: basket.bytecode.object, args: [officialRegistry, [...catalog].reverse()],
  }));
  assert.equal(await chain.getCode({ address: reordered.contractAddress }), await chain.getCode({ address: registry.contractAddress }));
  await assert.rejects(
    script("deployment-plan", "--receipt", reordered.transactionHash),
    /exact planned bytecode/,
  );
  for (const holder of [publisher, copier, forwarder.contractAddress]) {
    await mined(await wallet.writeContract({
      address: officialRegistry, abi: mock.abi, functionName: "setHolder", args: [holder, true], account: publisher,
    }));
  }

  const createFile = join(directory, "publish.json");
  const copyFile = join(directory, "copy.json");
  const maxFile = join(directory, "max-publish.json");
  await writeFile(createFile, JSON.stringify({
    kind: "publish", positions: [
      { ticker: "NVDA", weightBps: 6_000, sourcePostId: "123", reason: "Isolated release test." },
      { ticker: "AMZN", weightBps: 4_000, sourcePostId: "456", reason: "Second cited position." },
    ],
    title: "Local test", note: "", parentId: "0",
  }));
  await writeFile(copyFile, JSON.stringify({ kind: "copy", id: "1" }));
  await writeFile(maxFile, JSON.stringify({
    kind: "publish",
    positions: tokens.map(({ ticker }) => ({ ticker, weightBps: 2_500, sourcePostId: "123", reason: "x".repeat(120) })),
    title: "x".repeat(64), note: "x".repeat(280), parentId: "0",
  }));

  async function send(holder, file) {
    const { to, inputData } = await script("holder-proof", registry.contractAddress, holder, file);
    const receipt = await mined(await wallet.sendTransaction({ account: holder, to, data: inputData, value: 0n }));
    const verification = await script("holder-proof", to, holder, file, receipt.transactionHash);
    return { ...verification, receipt };
  }
  const at = (await chain.getBlock()).timestamp + 10n;
  await chain.request({ method: "evm_setNextBlockTimestamp", params: [Number(at)] });
  const published = await send(publisher, createFile);
  assert.equal(published.event, "BasketPublished");
  await assert.rejects(
    script("deployment-plan", "--receipt", published.hash),
    /successful direct creation/,
  );
  await chain.request({ method: "evm_setNextBlockTimestamp", params: [Number(at + 1n)] });
  const copied = await send(copier, copyFile);
  assert.equal(copied.event, "BasketCopied");
  assert.equal(copied.basket, published.basket);
  await assert.rejects(
    script("holder-proof", registry.contractAddress, publisher, copyFile, copied.hash),
    /must match the exact approved sender/,
  );
  await assert.rejects(
    script("holder-proof", forwarder.contractAddress, copier, copyFile),
    /Deployed bytecode does not match/,
  );

  await chain.request({ method: "evm_setNextBlockTimestamp", params: [Number(at + 2n)] });
  await mined(await wallet.writeContract({
    account: publisher, address: forwarder.contractAddress, abi: forwarding.abi,
    functionName: "copy", args: [registry.contractAddress, 1n],
  }));
  await chain.request({ method: "evm_setNextBlockTimestamp", params: [Number(at + 3n)] });
  const afterCutoff = await send(publisher, maxFile);
  const gas = { deploy: registry.gasUsed, publishTwoPositions: published.receipt.gasUsed,
    publishMaximumPayload: afterCutoff.receipt.gasUsed, copy: copied.receipt.gasUsed };
  assert(gas.publishMaximumPayload > gas.publishTwoPositions);
  t.diagnostic("Local receipt gas used " + JSON.stringify(gas, (_, value) => typeof value === "bigint" ? value.toString() : value));
  const time = (seconds) => new Date(Number(seconds) * 1000).toISOString().replace(".000", "");
  const args = [registry.contractAddress, published.block, afterCutoff.block, time(at), time(at + 3n)];
  const evidence = await script("activity", ...args);
  assert.deepEqual(evidence, await script("activity", ...args));
  assert.equal(evidence.uniqueHolders, 2);
  assert.deepEqual(evidence.counts, { published: 1, copied: 1 });
  assert.deepEqual(evidence.excluded, { outsideWindow: 1, indirectCall: 1 });
  assert.deepEqual(evidence.transactions.map((entry) => entry.hash), [published.hash, copied.hash]);
});
