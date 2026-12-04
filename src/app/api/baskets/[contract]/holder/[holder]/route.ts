import { getAddress, isAddress } from "viem";
import { configuredBasket } from "@/lib/chain";
import { holderBaskets } from "@/lib/published";

// Used by /me for the connected wallet's own baskets only.
export async function GET(_request: Request, { params }: { params: Promise<{ contract: string; holder: string }> }) {
  const { contract, holder } = await params;
  const address = configuredBasket(contract);
  if (!address) return Response.json({ error: "Registry not found." }, { status: 404 });
  if (!isAddress(holder, { strict: false })) return Response.json({ error: "Invalid address." }, { status: 400 });

  try {
    return Response.json(await holderBaskets(address, getAddress(holder)), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The chain is temporarily unavailable." }, { status: 503 });
  }
}
