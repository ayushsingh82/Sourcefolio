import { readFileSync } from "node:fs";
import { encodeDeployData } from "viem";
import { bsc } from "viem/chains";
import { officialRegistry, tokens } from "./catalog.mjs";

const artifactUrl = new URL("../out/AgentBaskets.sol/AgentBaskets.json", import.meta.url);
const { abi, bytecode } = JSON.parse(readFileSync(artifactUrl, "utf8"));
const addresses = tokens.map((token) => token.address);
console.log(JSON.stringify({
  chainId: bsc.id,
  registry: officialRegistry,
  catalog: addresses,
  transaction: { value: "0x0", data: encodeDeployData({ abi, bytecode: bytecode.object, args: [officialRegistry, addresses] }) },
}, null, 2));
