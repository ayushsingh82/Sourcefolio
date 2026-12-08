"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { isHash, type Hex } from "viem";
import { usePublicClient } from "wagmi";
import { basketPath, chain } from "@/lib/chain";
import { BSC_MAINNET_BASKETS_ADDRESS, PROJECT_AGENT_WALLET } from "@/lib/constant";
import { projectWalletBasketId } from "@/lib/projectWalletReceipt";

export function ProjectWalletAction({ action, data, reason }: {
  action: "publish" | "copy";
  data?: Hex;
  reason?: string;
}) {
  return (
    <details open className="space-y-3 rounded-2xl bg-[#f3f5ff] p-4 text-sm ring-1 ring-[#e3e7f5]">
      <summary className="cursor-pointer font-semibold">{action === "publish" ? "Publish" : "Copy"} with {PROJECT_AGENT_WALLET.name}</summary>
      <p>Prepare a transaction for the owner of {PROJECT_AGENT_WALLET.name} to review and sign. The basket records the signing wallet.</p>
      <p className="break-all font-mono text-xs">{PROJECT_AGENT_WALLET.address}</p>
      {data ? <ProjectWalletPreview key={data} action={action} data={data} /> : <p>{reason}</p>}
    </details>
  );
}

function ProjectWalletPreview({ action, data }: { action: "publish" | "copy"; data: Hex }) {
  const client = usePublicClient({ chainId: chain.id });
  const [input, setInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState("");
  const [id, setId] = useState<bigint>();
  const target = BSC_MAINNET_BASKETS_ADDRESS;
  const command = `baw contract-call preview --binanceChainId ${chain.id} --from ${PROJECT_AGENT_WALLET.address} --to ${target} --value 0 --inputData ${data} --json`;

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hash = input.trim();
    if (!client || !isHash(hash) || checking) return;
    setChecking(true);
    setId(undefined);
    setStatus("");
    try {
      const [tx, receipt] = await Promise.all([client.getTransaction({ hash }), client.getTransactionReceipt({ hash })]);
      const basketId = projectWalletBasketId(data, tx, receipt);
      setId(basketId);
      if (basketId === undefined) setStatus("This transaction does not match this wallet action.");
    } catch {
      setStatus("The receipt is unavailable. Wait for the transaction to confirm and try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <>
      <p>Run the preview in the Binance CLI paired to {PROJECT_AGENT_WALLET.name} with Developer Mode enabled. For an in-app approval, check that the preview shows <code>requireConfirmation: true</code> before executing. Review the {action} and fee, then approve in Binance.</p>
      <label className="block text-xs font-semibold">
        Binance preview command
        <textarea readOnly value={command} rows={3} onFocus={(event) => event.currentTarget.select()}
          className="mt-1 w-full rounded-lg border border-[#cbd1e4] bg-white p-2 font-mono text-xs" />
      </label>
      <form className="space-y-2" onSubmit={(event) => void verify(event)}>
        <label className="block text-xs font-semibold">
          Mined transaction hash
          <input value={input} maxLength={66} spellCheck={false} disabled={checking} onChange={(event) => {
            setInput(event.target.value);
            setStatus("");
            setId(undefined);
          }} className="mt-1 w-full rounded-lg border border-[#cbd1e4] bg-white p-2 font-mono" placeholder="0x…" />
        </label>
        <button type="submit" disabled={!client || !isHash(input.trim()) || checking}
          className="rounded-full bg-[#0000FF] px-4 py-2 font-semibold text-white disabled:opacity-50">
          {checking ? "Checking receipt…" : "Verify receipt"}
        </button>
      </form>
      <div role="status">
        {status}
        {id !== undefined && (
          <Link className="font-semibold underline" href={action === "publish" ? basketPath(target, id) : `/app?from=${target.toLowerCase()}:${id}`}>
            {action === "publish" ? `Open published basket #${id}` : "Open in Desk"}
          </Link>
        )}
      </div>
    </>
  );
}
