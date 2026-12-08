"use client";

import Link from "next/link";
import { isAddressEqual, parseEventLogs } from "viem";
import { useConnection } from "wagmi";
import { BASKETS_ADDRESS, basketPath, basketsAbi, projectWalletDemo } from "@/lib/chain";
import { BSC_MAINNET_BASKETS_ADDRESS } from "@/lib/constant";
import { buildPublish, type BasketDraft } from "@/lib/publish";
import { sourceLink } from "@/lib/evidence";
import { WalletAction } from "@/components/WalletAction";
import { AgentIdGate } from "@/components/AgentIdGate";
import { ProjectWalletAction } from "@/components/ProjectWalletAction";

export function PublishButton({ draft }: { draft: BasketDraft }) {
  const { address: account } = useConnection();
  const target = BASKETS_ADDRESS;
  if (!target) return <p className="rounded-2xl bg-[#f3f5ff] p-4 text-sm">Publishing opens when the basket contract is configured.</p>;
  const built = buildPublish(draft);
  const demo = projectWalletDemo && isAddressEqual(target, BSC_MAINNET_BASKETS_ADDRESS) ? (
    <ProjectWalletAction action="publish" data={built.ok ? built.data : undefined} reason={built.ok ? undefined : built.reason} />
  ) : undefined;

  return (
    <AgentIdGate action="publish baskets" demo={demo}>
      {account && (
        <WalletAction
          key={`${account}:${target}`}
          account={account}
          target={target}
          actionId="publish"
          data={built.ok ? built.data : undefined}
          reason={built.ok ? undefined : built.reason}
          title="Publish this basket onchain"
          label="Publish under my Agent ID"
          confirmLabel="Sign and publish"
          result={(receipt) => {
            const log = parseEventLogs({ abi: basketsAbi, eventName: "BasketPublished", logs: receipt.logs })
              .find((entry) => isAddressEqual(entry.address, target) && isAddressEqual(entry.args.author, account));
            return log ? <Link className="font-semibold underline" href={basketPath(target, log.args.id)}>Open published basket #{log.args.id.toString()}</Link> : null;
          }}
        >
          <div>
            <p className="break-words font-semibold">{draft.title.trim()}</p>
            {draft.note.trim() && <p className="mt-1 break-words text-sm">{draft.note.trim()}</p>}
            {draft.parent && <p className="mt-1 text-xs">Based on basket #{draft.parent.id}</p>}
          </div>
          <ul className="space-y-2 rounded-2xl bg-[#f3f5ff] p-3 text-sm">
            {draft.items.map((item) => {
              const evidence = draft.evidence[item.ticker];
              const link = sourceLink(evidence?.sourcePostId.trim() ?? "");
              return (
                <li key={item.ticker} className="break-words">
                  <b>${item.ticker}</b> · {item.pct}%
                  {evidence?.reason && <p>{evidence.reason}</p>}
                  {link && <a href={link} target="_blank" rel="noreferrer" className="underline">Source post</a>}
                </li>
              );
            })}
          </ul>
        </WalletAction>
      )}
    </AgentIdGate>
  );
}
