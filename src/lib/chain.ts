import { bsc } from "wagmi/chains";

// MOCK for now. Shikhar replaces this with the real addresses and ABIs.
export const chain = bsc;

// SPACE ID Agent ID (ERC-721, non-transferable). Real address from the hackathon announcement.
export const AGENT_ID_ADDRESS = "0x60b9262456de011f7d15a54cdd8c48baaa8b022f" as const;

// Our contract. Not deployed yet; set NEXT_PUBLIC_BASKETS_ADDRESS after deploy.
export const BASKETS_ADDRESS = (process.env.NEXT_PUBLIC_BASKETS_ADDRESS ?? "") as `0x${string}` | "";

export const agentIdAbi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

// AgentBaskets ABI, from the interface in 07-nextjs-architecture.md.
// Shikhar: replace with the compiled ABI once the contract is final.
export const basketsAbi = [
  {
    type: "function",
    name: "publish",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokens", type: "address[]" },
      { name: "weightsBps", type: "uint16[]" },
      { name: "note", type: "string" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    type: "function",
    name: "copy",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [{ name: "newId", type: "uint256" }],
  },
  {
    type: "event",
    name: "BasketPublished",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "author", type: "address", indexed: true },
      { name: "tokens", type: "address[]", indexed: false },
      { name: "weightsBps", type: "uint16[]", indexed: false },
      { name: "note", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "BasketCopied",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "copier", type: "address", indexed: true },
      { name: "newId", type: "uint256", indexed: true },
    ],
  },
] as const;

export const explorerTx = (hash: string) => `https://bscscan.com/tx/${hash}`;
