"use client";

import { BaseError, UserRejectedRequestError, type TransactionReceipt } from "viem";
import { useWaitForTransactionReceipt } from "wagmi";
import { chain, explorerTx } from "@/lib/chain";

/** Short, human message for a failed wallet or contract call. */
export function txErrorMessage(error: unknown): string {
  if (error instanceof BaseError) {
    if (error.walk((e) => e instanceof UserRejectedRequestError)) return "You cancelled the transaction in your wallet.";
    if (/NO_AGENT_ID/.test(error.message)) return "This wallet doesn't hold an Agent ID.";
    return error.shortMessage || "The transaction failed.";
  }
  return error instanceof Error ? error.message : "The transaction failed.";
}

/** Tracks one transaction from wallet signature to confirmation. */
export function TxStatus({
  hash,
  writeError,
  onConfirmed,
  children,
}: {
  hash?: `0x${string}`;
  writeError?: unknown;
  onConfirmed?: (receipt: TransactionReceipt) => React.ReactNode;
  children?: React.ReactNode;
}) {
  const receipt = useWaitForTransactionReceipt({ hash, chainId: chain.id, query: { enabled: Boolean(hash) } });

  const box = "rounded-2xl px-4 py-3 text-sm";
  if (writeError) return <p className={`${box} bg-rose-50 text-rose-700`}>{txErrorMessage(writeError)}</p>;
  if (!hash) return null;

  const link = (
    <a href={explorerTx(hash)} target="_blank" rel="noreferrer" className="font-medium underline-offset-2 hover:underline">
      View on BscScan ↗
    </a>
  );
  if (receipt.isPending) {
    return (
      <p className={`${box} animate-pulse bg-[#fff8dc] text-[#7a5a00]`}>
        Waiting for BNB Chain to confirm… {link}
      </p>
    );
  }
  if (receipt.isError || receipt.data?.status === "reverted") {
    return (
      <p className={`${box} bg-rose-50 text-rose-700`}>
        The transaction did not go through. {link}
      </p>
    );
  }
  return (
    <div className={`${box} flex flex-col gap-1 bg-emerald-50 text-emerald-800`}>
      <span>Confirmed. {link}</span>
      {receipt.data && onConfirmed ? onConfirmed(receipt.data) : null}
      {children}
    </div>
  );
}
