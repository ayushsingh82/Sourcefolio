import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { BASKETS_ADDRESS, canUseProjectWallet, chain } from "@/lib/chain";
import { BSC_MAINNET_BASKETS_ADDRESS, PROJECT_AGENT_WALLET } from "@/lib/constant";
import { confirmLocalBroadcast } from "@/lib/confirmLocalBroadcast";
import { walletSettingsSchema } from "@/lib/binanceWalletSettings";
import { walletCall, walletLoopbackHosts } from "@/lib/projectWalletCall";

const reviews = new Map<string, { requestId: string; expiresAt: number; localPrompt?: string }>();
const risk = z.object({ title: z.string(), description: z.string().optional() });
const previewSchema = z.object({
  requestId: z.string().min(1), expiresAt: z.number(), requireConfirmation: z.boolean(),
  parsedTx: z.record(z.string(), z.unknown()),
  simulationResult: z.object({ simulationCode: z.string(), simulationErrorDetail: z.unknown() }).passthrough(),
  risks: z.object({ riskDetails: z.array(risk), addresses: z.record(z.string(), z.object({ riskDetails: z.array(risk) })), riskBehaviors: z.array(z.unknown()) }).passthrough(),
});

async function baw(args: string[]): Promise<unknown> {
  const stdout = await new Promise<string>((resolve, reject) => {
    const env: NodeJS.ProcessEnv = { NODE_ENV: process.env.NODE_ENV };
    for (const key of ["HOME", "PATH", "USER", "TMPDIR", "LANG", "XDG_CONFIG_HOME", "XDG_DATA_HOME",
      "XDG_STATE_HOME", "XDG_RUNTIME_DIR", "BINANCE_BAW_DIR", "BINANCE_INSTANCE_ID", "HTTPS_PROXY", "HTTP_PROXY", "NO_PROXY"]) {
      if (process.env[key]) env[key] = process.env[key];
    }
    const child = execFile("baw", [...args, "--json"], { env, timeout: 30000, maxBuffer: 512 * 1024 }, (error, stdout) => {
      if (stdout && (!error || typeof error.code === "number")) return resolve(stdout);
      reject(new Error(error?.code === "ENOENT" ? "Install the Binance Agentic Wallet CLI on this computer." : "Binance did not return a result. Check the Binance app before retrying."));
    });
    child.stdin?.end();
  });
  const result = JSON.parse(stdout);
  if (result.success !== true) {
    if (result.error?.name === "NOT_LOGGED_IN") throw new Error("Pair cogenta.ai on this computer with baw auth signin, then try again.");
    throw new Error(String(result.error?.message || "Binance declined the request.").slice(0, 300));
  }
  return result.data;
}

function isLocal(req: NextApiRequest) {
  const peer = req.socket.remoteAddress;
  const loopback = (value?: string) => ["::1", "::ffff:127.0.0.1", "127.0.0.1"].includes(value ?? "");
  if (process.env.VERCEL || !loopback(peer)) return false;
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded && (typeof forwarded !== "string" || !forwarded.split(",").every(ip => loopback(ip.trim())))) return false;
  try {
    const origin = new URL(req.headers.origin ?? "");
    return walletLoopbackHosts.includes(origin.hostname) && origin.host === req.headers.host &&
      ["http:", "https:"].includes(origin.protocol) && (!req.headers["sec-fetch-site"] || req.headers["sec-fetch-site"] === "same-origin");
  } catch { return false; }
}

export const config = { api: { bodyParser: { sizeLimit: "24kb" } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (!isLocal(req)) return res.status(403).json({ error: "Open the review on the paired computer." });
  if (req.method !== "POST" || !req.headers["content-type"]?.startsWith("application/json")) return res.status(405).end();
  if (!BASKETS_ADDRESS || !canUseProjectWallet(BASKETS_ADDRESS)) return res.status(403).json({ error: "Project wallet writes are unavailable." });
  for (const [key, review] of reviews) if (review.expiresAt <= Date.now()) reviews.delete(key);
  try {
    if (req.body?.step === "confirm") {
      const review = reviews.get(req.body.ticket);
      if (!review) return res.status(409).json({ error: "This review expired or was already sent. Check Binance before preparing another." });
      if (Boolean(review.localPrompt) !== (req.body.directBroadcast === true)) {
        return res.status(409).json({ error: "Preview again to review how Binance will sign this request." });
      }
      reviews.delete(req.body.ticket);
      if (review.localPrompt) {
        let approved;
        try {
          approved = await confirmLocalBroadcast(review.localPrompt);
        } catch {
          return res.status(503).json({ error: "Could not open the confirmation on the paired computer. Open Sourcefolio in a desktop session and preview again." });
        }
        if (!approved) return res.json({ status: "CANCELLED" });
        if (Date.now() >= review.expiresAt) return res.status(409).json({ error: "The preview expired while awaiting confirmation. Preview again." });
      }
      const order = z.object({ status: z.string(), orderId: z.string(), txHash: z.string().nullish() }).parse(
        await baw(["contract-call", "execute", "--requestId", review.requestId]));
      return res.json(order);
    }
    const call = walletCall(req.body?.data);
    if (req.body?.step !== "preview" || !call) return res.status(400).json({ error: "Choose a valid basket to publish or copy." });
    const settings = walletSettingsSchema.parse(await baw(["wallet", "settings"]));
    if (!settings.devMode?.enabled || (settings.devMode.expiresAt ?? 0) <= Date.now()) throw new Error("Enable Developer Mode in Binance → Agentic Wallet → Settings, then retry.");
    const wallet = z.object({ addresses: z.array(z.object({ binanceChainId: z.coerce.string(), address: z.string() })) }).parse(await baw(["wallet", "address"]));
    if (!wallet.addresses.some(a => a.binanceChainId === String(chain.id) && a.address.toLowerCase() === PROJECT_AGENT_WALLET.address.toLowerCase())) throw new Error("Pair the cogenta.ai BSC wallet on this computer.");
    const preview = previewSchema.parse(await baw(["contract-call", "preview", "--binanceChainId", String(chain.id), "--from", PROJECT_AGENT_WALLET.address, "--to", BSC_MAINNET_BASKETS_ADDRESS, "--value", "0", "--inputData", call.data]));
    if (preview.simulationResult.simulationCode !== "000000000" || preview.simulationResult.simulationErrorDetail) throw new Error("Binance simulation failed. Check the draft and wallet balance.");
    if (preview.expiresAt <= Date.now()) throw new Error("This preview expired. Preview the basket again.");
    const warnings = [...preview.risks.riskDetails.map(r => [r.title, r.description].filter(Boolean).join(" — ")),
      ...Object.entries(preview.risks.addresses).flatMap(([address, entry]) => entry.riskDetails.map(r => [address, r.title, r.description].filter(Boolean).join(" — "))),
      ...preview.risks.riskBehaviors.map(r => JSON.stringify(r))];
    for (const field of ["authorityChanges", "allowanceChanges"] as const) {
      const changes = preview.simulationResult[field];
      if (Array.isArray(changes) && changes.length) warnings.push(`${field}: ${JSON.stringify(changes)}`);
    }
    if (reviews.size >= 64) throw new Error("Too many open wallet reviews. Try again shortly.");
    const ticket = randomUUID();
    const localPrompt = preview.requireConfirmation ? undefined : [
      `Confirm to ${call.action} on BSC mainnet now. Binance will sign with ${PROJECT_AGENT_WALLET.name} and broadcast immediately. Network fees apply.`,
      `From ${PROJECT_AGENT_WALLET.address}\nTo AgentBaskets ${BSC_MAINNET_BASKETS_ADDRESS}\nValue 0 BNB`,
      call.description, ...warnings,
    ].join("\n\n");
    reviews.set(ticket, { requestId: preview.requestId, expiresAt: preview.expiresAt, localPrompt });
    return res.json({ ticket, requireConfirmation: preview.requireConfirmation, warnings, parsed: preview.parsedTx, simulation: preview.simulationResult, description: call.description });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const field = error.issues[0]?.path.join(".") || "response";
      return res.status(502).json({ error: `Sourcefolio could not read Binance’s ${field} field.` });
    }
    if (error instanceof SyntaxError) return res.status(502).json({ error: "Binance CLI returned invalid JSON." });
    return res.status(422).json({ error: error instanceof Error ? error.message : "Binance could not complete the request." });
  }
}
