"use client";

import { useState } from "react";
import { formatEther, isAddressEqual, isHash, type Address, type Hash, type Hex, type TransactionReceipt } from "viem";
import { useConnection, useEstimateGas, useGasPrice, useReadContract, useSendTransaction, useTransaction, useWaitForTransactionReceipt } from "wagmi";
import { AGENT_ID_ADDRESS, basketsAbi, chain, explorerTx } from "@/lib/chain";
import { ConfirmModal } from "@/components/ConfirmModal";
import { txErrorMessage } from "@/lib/walletError";

type Pending = { hash: Hash; data: Hex };

function saved(key: string): Pending | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    return value && typeof value.hash === "string" && isHash(value.hash) &&
      typeof value.data === "string" && /^0x(?:[0-9a-f]{2})+$/i.test(value.data) ? value as Pending : null;
  } catch {
    return null;
  }
}

function persist(key: string, pending: Pending | null) {
  try {
    if (pending) localStorage.setItem(key, JSON.stringify(pending));
    else localStorage.removeItem(key);
  } catch {
    // In-memory tracking remains available when storage is blocked.
  }
}

export function WalletAction({ account, target, actionId, data, reason, label, title, confirmLabel, children, result }: {
  account: Address;
  target: Address;
  actionId: string;
  data?: Hex;
  reason?: string;
  label: string;
  title: string;
  confirmLabel: string;
  children: React.ReactNode;
  result: (receipt: TransactionReceipt) => React.ReactNode | null;
}) {
  const connection = useConnection();
  const key = `agent-baskets:tx:${chain.id}:${target.toLowerCase()}:${account.toLowerCase()}:${actionId}`;
  const [pending, setPending] = useState(() => saved(key));
  const [review, setReview] = useState<Hex>();
  const write = useSendTransaction();
  const current = connection.address?.toLowerCase() === account.toLowerCase() && connection.chainId === chain.id;
  const gas = useEstimateGas({
    to: target, account, data: review, value: 0n, chainId: chain.id,
    query: { enabled: Boolean(review && !pending && current), retry: false },
  });
  const registry = useReadContract({
    address: target, abi: basketsAbi, functionName: "agentId", chainId: chain.id,
    query: { enabled: Boolean(review && !pending && current), retry: false, staleTime: 60_000 },
  });
  const price = useGasPrice({ chainId: chain.id, query: { enabled: Boolean(review && !pending) } });
  const receipt = useWaitForTransactionReceipt({
    chainId: chain.id,
    hash: pending?.hash,
    timeout: 90_000,
    onReplaced(replacement) {
      if (!pending) return;
      const updated = { ...pending, hash: replacement.transaction.hash };
      persist(key, updated);
      setPending(updated);
    },
    query: { enabled: Boolean(pending), retry: false },
  });
  const transaction = useTransaction({
    chainId: chain.id,
    hash: receipt.data?.transactionHash,
    query: { enabled: Boolean(receipt.data), retry: 1 },
  });

  const tx = transaction.data;
  const matches = pending && tx && tx.to && isAddressEqual(tx.to, target) && isAddressEqual(tx.from, account)
    && tx.input.toLowerCase() === pending.data.toLowerCase() && tx.value === 0n;
  const confirmed = receipt.data?.status === "success" && matches ? result(receipt.data) : null;
  const final = Boolean(receipt.data && tx);
  const problem = receipt.isError || transaction.isError;
  const explorer = pending ? explorerTx(pending.hash) : null;

  function track(value: Pending | null) {
    persist(key, value);
    setPending(value);
  }

  const changed = !current || review !== data;
  const blocked = changed ? "Your wallet or basket changed. Close this review and open it again."
    : registry.isError || (registry.data && !isAddressEqual(registry.data, AGENT_ID_ADDRESS))
      ? "The basket contract's Agent ID registry could not be verified."
      : gas.isError ? txErrorMessage(gas.error)
    : price.isError ? "The network fee is unavailable. Try again shortly."
    : !registry.isSuccess || !gas.isSuccess || !price.isSuccess ? "Checking the transaction and network fee…" : null;

  return (
    <div className="space-y-2">
      {pending ? (
        <div className="space-y-2 rounded-2xl bg-[#fff8dc] p-4 text-sm" aria-live="polite">
          {confirmed ?? <p>{final
            ? "This transaction did not record the reviewed action."
            : problem ? "Confirmation is unresolved. Check the transaction again before sending another."
            : "Waiting for the transaction and its receipt…"}</p>}
          {explorer ? <a href={explorer} className="block underline" target="_blank" rel="noreferrer">View transaction on BscScan</a> :
            <p className="break-all font-mono text-xs">{pending.hash}</p>}
          {problem && !final ? <button type="button" className="underline" onClick={() => {
            void receipt.refetch();
            if (receipt.data) void transaction.refetch();
          }}>Check again</button> : null}
          {final && (!confirmed || actionId === "publish") ? (
            <button type="button" className="block underline" onClick={() => { track(null); write.reset(); }}>
              {confirmed ? "Dismiss receipt" : "Dismiss and try again"}
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <button
            type="button"
            disabled={!data}
            onClick={() => {
              const existing = saved(key);
              if (existing) setPending(existing);
              else { write.reset(); setReview(data); }
            }}
            className="w-full rounded-full bg-[#F0B90B] px-5 py-3 text-sm font-semibold text-[#17171a] hover:bg-[#e0ab00] disabled:opacity-50"
          >
            {label}
          </button>
          {reason && <p className="text-xs text-[#6b6a63]">{reason}</p>}
        </>
      )}
      {review && !pending ? (
        <ConfirmModal
          title={title}
          confirmLabel={confirmLabel}
          busy={write.isPending}
          blockedReason={blocked}
          onConfirm={() => {
            if (!review || blocked || write.isPending) return;
            const existing = saved(key);
            if (existing) { setPending(existing); setReview(undefined); return; }
            void write.mutateAsync({ account, to: target, data: review, value: 0n, chainId: chain.id })
              .then((hash) => { track({ hash, data: review }); setReview(undefined); })
              .catch(() => { /* The wallet error is shown in the review. */ });
          }}
          onClose={() => setReview(undefined)}
        >
          {children}
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs text-[#6b6a63]">
            <dt>Network</dt><dd>BNB Smart Chain</dd>
            <dt>From</dt><dd className="break-all font-mono">{account}</dd>
            <dt>Target</dt><dd className="break-all font-mono">{target}</dd>
            <dt>Transfer</dt><dd>0 BNB. Only a network fee applies.</dd>
            <dt>Estimated fee</dt><dd>{gas.data !== undefined && price.data !== undefined ? `${formatEther(gas.data * price.data)} BNB` : "Pending"}</dd>
          </dl>
          {write.error && <p className="text-sm text-rose-700">{txErrorMessage(write.error)}</p>}
        </ConfirmModal>
      ) : null}
    </div>
  );
}
