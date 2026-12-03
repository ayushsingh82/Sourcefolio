import { encodeAbiParameters, encodeDeployData } from "viem";
import { bsc } from "viem/chains";
import { officialRegistry, tokens } from "./catalog.mjs";

import { basketArtifact } from "./registry.mjs";

const { abi, bytecode, metadata } = basketArtifact();
const addresses = tokens.map((token) => token.address);
const args = [officialRegistry, addresses];
const constructor = abi.find((item) => item.type === "constructor");
const [source, name] = Object.entries(metadata.settings.compilationTarget)[0];
console.log(JSON.stringify({
  chainId: bsc.id,
  registry: officialRegistry,
  catalog: addresses,
  verification: {
    contract: source + ":" + name,
    compilerVersion: metadata.compiler.version,
    evmVersion: metadata.settings.evmVersion,
    constructorArguments: encodeAbiParameters(constructor.inputs, args),
  },
  transaction: { value: "0x0", data: encodeDeployData({ abi, bytecode: bytecode.object, args }) },
}, null, 2));
