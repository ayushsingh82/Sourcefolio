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
