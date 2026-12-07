import { parseArgs } from "node:util";
import { encodeAbiParameters, encodeDeployData, getContractAddress, isAddressEqual, isHash } from "viem";
import { bsc } from "viem/chains";
import { BSC_MAINNET_BASKETS_ADDRESS } from "../../src/lib/constant.ts";
import { officialRegistry, tokens } from "./catalog.mjs";
import { basketArtifact, client, releaseBytecode, requireBsc, verifyRegistry } from "./registry.mjs";

const { values } = parseArgs({ options: { receipt: { type: "string" } } });
const hash = values.receipt;
if (hash !== undefined && !isHash(hash)) throw new Error("Expected a deployment transaction hash after --receipt.");

const artifact = basketArtifact();
const { abi, bytecode, metadata } = artifact;
const addresses = tokens.map((token) => token.address);
const args = [officialRegistry, addresses];
const constructor = abi.find((item) => item.type === "constructor");
const [source, name] = Object.entries(metadata.settings.compilationTarget)[0];
const data = encodeDeployData({ abi, bytecode: bytecode.object, args });
const plan = {
  chainId: bsc.id,
  registry: officialRegistry,
  catalog: addresses,
  verification: {
    contract: source + ":" + name,
    compilerVersion: metadata.compiler.version,
    evmVersion: metadata.settings.evmVersion,
    constructorArguments: encodeAbiParameters(constructor.inputs, args),
  },
  transaction: { value: "0x0", data },
};

if (hash === undefined) {
  console.log(JSON.stringify(plan, null, 2));
} else {
  await requireBsc();
  const [transaction, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash }),
  ]);
  const expectedData = receipt.contractAddress
    ? encodeDeployData({ abi, bytecode: releaseBytecode(bytecode.object, receipt.contractAddress), args })
    : data;

  if (receipt.status !== "success" || !receipt.contractAddress || receipt.to !== null || transaction.to !== null
    || !isAddressEqual(receipt.from, transaction.from) || transaction.blockHash !== receipt.blockHash
    || transaction.blockNumber !== receipt.blockNumber || transaction.value !== 0n || transaction.input.toLowerCase() !== expectedData.toLowerCase()) {
    throw new Error("The receipt must be a successful direct creation with the exact planned bytecode, arguments, and zero native value.");
  }

  const address = getContractAddress({ from: transaction.from, nonce: BigInt(transaction.nonce) });
  if (!isAddressEqual(address, receipt.contractAddress)) throw new Error("The deployed address does not match the creator and nonce.");

  await verifyRegistry(address, artifact);
  const block = await client.getBlock({ blockNumber: receipt.blockNumber });
  if (block.hash !== receipt.blockHash) throw new Error("The deployment block changed during verification. Retry with a confirmed receipt.");

  console.log(JSON.stringify({
    chainId: plan.chainId,
    contractAddress: address,
    deployer: receipt.from,
    deploymentHash: receipt.transactionHash,
    deploymentBlock: receipt.blockNumber.toString(),
    blockHash: receipt.blockHash,
    timestamp: new Date(Number(block.timestamp) * 1000).toISOString(),
    gasUsed: receipt.gasUsed.toString(),
    networkFeeWei: (receipt.gasUsed * receipt.effectiveGasPrice).toString(),
    registry: plan.registry,
    catalog: plan.catalog,
    verification: isAddressEqual(address, BSC_MAINNET_BASKETS_ADDRESS)
      ? { ...plan.verification, contract: "contracts/src/AgentBaskets.sol:AgentBaskets" }
      : plan.verification,
  }, null, 2));
}
