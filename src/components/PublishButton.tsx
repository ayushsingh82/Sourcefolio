"use client";

import { useState } from "react";
import { encodeFunctionData, formatEther, parseEventLogs } from "viem";
import { useConnection, useEstimateGas, useGasPrice, useSimulateContract, useWriteContract } from "wagmi";
import Link from "next/link";
import type { BasketItem } from "@/lib/basket";
import { basketsAbi, chain } from "@/lib/chain";
import { short } from "@/lib/agentId";
import { buildPublish, NOTE_MAX_BYTES, noteBytes } from "@/lib/publish";
import { BSTOCK_BY_TICKER } from "@/lib/bstocks";
import { ConfirmModal } from "@/components/ConfirmModal";
import { TxStatus, txErrorMessage } from "@/components/TxStatus";

/**
 * Publish the basket under the user's Agent ID: review screen first, then the
 * user's own wallet signs `publish(tokens, weightsBps, note)`. Wrap in AgentIdGate.
 */
export function PublishButton({ items, note, onNote }: { items: BasketItem[]; note: string; onNote: (n: string) => void }) {
  const [open, setOpen] = useState(false);
  const { address: account } = useConnection();
  const built = buildPublish(items, note);
  const ready = built.ok;

  // Dry-run the call first so a revert (no Agent ID, bad weights) shows here, not after signing.
  const sim = useSimulateContract({
    address: ready ? built.address : undefined,
    abi: basketsAbi,
    functionName: "publish",
    args: ready ? built.args : undefined,
    account,
    chainId: chain.id,
    query: { enabled: open && ready && Boolean(account) },
  });
  const gas = useEstimateGas({
    to: ready ? built.address : undefined,
    data: ready ? encodeFunctionData({ abi: basketsAbi, functionName: "publish", args: built.args }) : undefined,
    account,
    chainId: chain.id,
    query: { enabled: open && ready && Boolean(account) && sim.isSuccess },
  });
  const gasPrice = useGasPrice({ chainId: chain.id, query: { enabled: open && ready } });
  const fee = gas.data && gasPrice.data ? formatEther(gas.data * gasPrice.data) : null;

  const write = useWriteContract();
  const blocked = !ready ? built.reason : sim.isError ? txErrorMessage(sim.error) : sim.isPending ? "Checking the transaction…" : null;

  return (
    <>
      <button
        type="button"
        disabled={items.length === 0}
        onClick={() => {
          write.reset();
          setOpen(true);
        }}
        className="w-full rounded-full bg-[#F0B90B] px-5 py-3 text-sm font-semibold text-[#17171a] transition-colors hover:bg-[#e0ab00] disabled:opacity-50"
      >
        Publish under my Agent ID
      </button>

      {open ? (
        <ConfirmModal
          title="Publish this basket onchain"
          confirmLabel="Sign and publish"
          busy={write.isPending}
          blockedReason={write.data ? "Already sent. Close this window to publish another basket." : blocked}
          onConfirm={() => sim.data && write.mutate(sim.data.request)}
          onClose={() => setOpen(false)}
        >
          <ul className="flex flex-col divide-y divide-[#f3ecd0] rounded-2xl ring-1 ring-[#f0e3b0]">
            {items.map((it) => {
              const addr = BSTOCK_BY_TICKER.get(it.ticker)?.address;
              return (
                <li key={it.ticker} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span>
                    <b>${it.ticker}</b>{" "}
                    <span className="font-mono text-xs text-[#8e8a76]">{addr ? short(addr) : "address not verified"}</span>
                  </span>
                  <span className="font-mono font-semibold tabular-nums">{it.pct}%</span>
                </li>
              );
            })}
          </ul>
          <label className="flex flex-col gap-1 text-sm">
            <span className="flex justify-between text-xs text-[#6b6a63]">
              <span>Note (public, stored onchain)</span>
              <span className={noteBytes(note) > NOTE_MAX_BYTES ? "text-rose-600" : ""}>
                {noteBytes(note)}/{NOTE_MAX_BYTES}
              </span>
            </span>
            <textarea
              value={note}
              onChange={(e) => onNote(e.target.value)}
              rows={2}
              disabled={write.isPending || Boolean(write.data)}
              className="resize-none rounded-2xl bg-[#fffdf5] px-3 py-2 ring-1 ring-[#f0e3b0] outline-none focus:ring-[#F0B90B]"
            />
          </label>
          <dl className="grid grid-cols-2 gap-y-1 text-xs text-[#6b6a63]">
            <dt>Network</dt>
            <dd className="text-right">BNB Smart Chain</dd>
            <dt>Moves funds</dt>
            <dd className="text-right">No. This only records the basket.</dd>
            <dt>Network fee</dt>
            <dd className="text-right">{fee ? `≈ ${Number(fee).toFixed(6)} BNB` : ready ? "Estimating…" : "-"}</dd>
          </dl>
          <TxStatus
            hash={write.data}
            writeError={write.error}
            onConfirmed={(receipt) => {
              const [ev] = parseEventLogs({ abi: basketsAbi, eventName: "BasketPublished", logs: receipt.logs });
              return ev ? (
                <Link href={`/basket/${ev.args.id}`} className="font-semibold underline-offset-2 hover:underline">
                  Basket #{ev.args.id.toString()} is live. Open its page →
                </Link>
              ) : null;
            }}
          />
        </ConfirmModal>
      ) : null}
    </>
  );
}
