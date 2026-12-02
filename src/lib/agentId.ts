"use client";

import { useConnection, useReadContract } from "wagmi";
import { AGENT_ID_ADDRESS, agentIdAbi, chain } from "@/lib/chain";

export type AgentIdState =
  | { status: "disconnected" }
  | { status: "wrong_network"; address: `0x${string}` }
  | { status: "checking"; address: `0x${string}` }
  | { status: "error"; address: `0x${string}`; retry: () => void }
  | { status: "none"; address: `0x${string}` }
  | { status: "holder"; address: `0x${string}`; count: bigint };

/**
 * The connected wallet's own Agent ID state, from `balanceOf` on BSC.
 * Only ever checks the user's own address: we never look up other people.
 */
export function useAgentId(): AgentIdState {
  const { address, chainId, isConnected } = useConnection();
  const onChain = chainId === chain.id;
  const read = useReadContract({
    address: AGENT_ID_ADDRESS,
    abi: agentIdAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: chain.id,
    query: { enabled: Boolean(address) && onChain, staleTime: 60_000 },
  });

  if (!isConnected || !address) return { status: "disconnected" };
  if (!onChain) return { status: "wrong_network", address };
  if (read.isPending) return { status: "checking", address };
  if (read.isError) return { status: "error", address, retry: () => void read.refetch() };
  const count = read.data ?? BigInt(0);
  return count > BigInt(0) ? { status: "holder", address, count } : { status: "none", address };
}

export const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
