"use client";

import Link from "next/link";
import { encodeFunctionData, isAddressEqual, parseEventLogs, type Address } from "viem";
import { useConnection, useReadContract } from "wagmi";
import { basketsAbi, chain, canUseProjectWallet } from "@/lib/chain";
import { PROJECT_AGENT_WALLET } from "@/lib/constant";
import { AgentIdGate } from "@/components/AgentIdGate";
import { WalletAction } from "@/components/WalletAction";
import { ProjectWalletAction } from "@/components/ProjectWalletAction";

export function CopyBasket({ target, id, author }: { target: Address; id: string; author: Address }) {
  const { address: account, chainId } = useConnection();
  const basketId = BigInt(id);
  const data = encodeFunctionData({ abi: basketsAbi, functionName: "copy", args: [basketId] });
  const own = Boolean(account && isAddressEqual(account, author));
  const projectWalletEnabled = canUseProjectWallet(target);
  const projectWalletOwn = isAddressEqual(author, PROJECT_AGENT_WALLET.address);
  const copied = useReadContract({
    address: target,
    abi: basketsAbi,
    functionName: "hasCopied",
    args: account ? [basketId, account] : undefined,
    chainId: chain.id,
    query: { enabled: Boolean(account && !own && chainId === chain.id), retry: 1 },
  });
  const projectWalletCopied = useReadContract({
    address: target,
    abi: basketsAbi,
    functionName: "hasCopied",
    args: [basketId, PROJECT_AGENT_WALLET.address],
    chainId: chain.id,
    query: { enabled: projectWalletEnabled && !projectWalletOwn, retry: 1 },
  });
  const open = <Link href={`/app?from=${target.toLowerCase()}:${id}`} className="inline-block rounded-full bg-[#0000FF] px-5 py-3 text-sm font-semibold text-white">Open in Desk</Link>;
  if (account && chainId === chain.id && (own || copied.data)) return open;
  const projectWallet = projectWalletEnabled ? (
    projectWalletOwn || projectWalletCopied.data
      ? <div className="space-y-2"><p className="text-sm">{PROJECT_AGENT_WALLET.name} already has this basket.</p>{open}</div>
      : <ProjectWalletAction action="copy" data={data} />
  ) : undefined;

  return (
    <AgentIdGate action="copy this basket" projectWallet={projectWallet}>
      {account && copied.isError ? (
        <button type="button" className="underline" onClick={() => void copied.refetch()}>Retry checking your copy</button>
      ) : account && !copied.isPending ? (
        <WalletAction
          key={`${account}:${target}:${id}`}
          account={account}
          target={target}
          actionId={`copy:${id}`}
          data={data}
          label="Copy under my Agent ID"
          title={`Copy basket #${id}`}
          confirmLabel="Sign and copy"
          result={(receipt) => {
            const log = parseEventLogs({ abi: basketsAbi, eventName: "BasketCopied", logs: receipt.logs })
              .find((entry) => isAddressEqual(entry.address, target)
                && isAddressEqual(entry.args.holder, account) && entry.args.id === basketId);
            return log ? open : null;
          }}
        >
          <p className="text-sm">This records your copy and opens the original allocation and sources in your dashboard.</p>
        </WalletAction>
      ) : <p className="text-sm">Checking for an existing copy…</p>}
    </AgentIdGate>
  );
}
