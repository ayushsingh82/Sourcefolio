"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { isHash, type Hex } from "viem";
import { usePublicClient } from "wagmi";
import { basketPath, chain } from "@/lib/chain";
import { BSC_MAINNET_BASKETS_ADDRESS, PROJECT_AGENT_WALLET } from "@/lib/constant";
import { useMounted } from "@/lib/useMounted";
import { walletLoopbackHosts } from "@/lib/projectWalletCall";
import { projectWalletBasketId } from "@/lib/projectWalletReceipt";

export function ProjectWalletAction({ action, data, reason }: {
  action: "publish" | "copy";
  data?: Hex;
  reason?: string;
}) {
  return (
    <details open className="space-y-3 rounded-2xl bg-[#f3f5ff] p-4 text-sm ring-1 ring-[#e3e7f5]">
      <summary className="cursor-pointer font-semibold">{action === "publish" ? "Publish" : "Copy"} with {PROJECT_AGENT_WALLET.name}</summary>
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
  const mounted = useMounted();
  const local = mounted && walletLoopbackHosts.includes(window.location.hostname);
  const [review, setReview] = useState<{ ticket: string | null; description: string; warnings: string[]; parsed: Record<string, unknown>; simulation: Record<string, unknown> }>();
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState("");
  const [feedback, setFeedback] = useState("");
  const buttonClass = "rounded-full bg-[#0000FF] px-4 py-2 font-semibold text-white disabled:opacity-50";

  async function requestApproval() {
    if (pending || order) return;
    setPending(true);
    setFeedback("");
    try {
      const response = await fetch("/api/project-wallet", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review?.ticket ? { step: "confirm", ticket: review.ticket } : { step: "preview", data }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Binance could not complete the request.");
      if (!review?.ticket) {
        setReview(result);
      } else {
        setReview(undefined);
        setOrder(result.orderId);
        if (result.txHash && isHash(result.txHash)) setInput(result.txHash);
        setFeedback(result.status === "PENDING_CONFIRMATION"
          ? "Request sent. Open your Binance app and approve or reject the basket."
          : `Binance returned ${result.status}. Check the order in your wallet.`);
      }
    } catch (error) {
      setReview(undefined);
      const message = error instanceof Error ? error.message : "The wallet request was interrupted.";
      setFeedback(review?.ticket ? `${message} Check the order in Binance before retrying.` : message);
    } finally {
      setPending(false);
    }
  }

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
      {mounted && (local ? <>
        <p>BSC mainnet · Transaction value 0 BNB · network fee applies.</p>
        {review && <div className="space-y-2">
          <p className="whitespace-pre-line break-words">{review.description}</p>
          <p>From {PROJECT_AGENT_WALLET.name} to AgentBaskets.</p>
          {review.ticket === null && <p role="status">Preview succeeded. Binance would sign this call without a phone prompt. To publish or copy with wallet confirmation, connect a wallet that holds an Agent ID and select the option to use your own ID.</p>}
          {review.warnings.map((warning, index) => <p key={index} role="alert">{warning}</p>)}
          <details><summary>Binance transaction and simulation details</summary>
            <pre className="whitespace-pre-wrap break-all text-xs">{JSON.stringify({ from: PROJECT_AGENT_WALLET.address, to: target, ...review.parsed, simulation: review.simulation }, null, 2)}</pre>
          </details>
        </div>}
        {!order && <button type="button" disabled={pending} className={buttonClass} onClick={() => void requestApproval()}>
          {pending ? "Contacting Binance…" : review?.ticket ? "Send to Binance for approval" : review ? "Refresh preview" : "Preview in Binance"}
        </button>}
        <p role="status">{feedback}</p>
        {order && <p className="break-all text-xs">Binance order {order}</p>}
      </> : <>
        <p>Continue on the computer running Sourcefolio at localhost:3000 and paired to {PROJECT_AGENT_WALLET.name}.</p>
        <a className="font-semibold underline" href={`http://localhost:3000/wallet-review#${data}`} rel="noreferrer" target="_blank">Open basket in local wallet review</a>
      </>)}
      <details open={order ? true : undefined}>
        <summary className="cursor-pointer">Check a mined receipt</summary>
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
      </details>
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
