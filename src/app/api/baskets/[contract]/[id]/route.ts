import { configuredBasket, parseBasketId } from "@/lib/chain";
import { readBasket } from "@/lib/published";

export async function GET(_request: Request, { params }: { params: Promise<{ contract: string; id: string }> }) {
  const { contract, id } = await params;
  const address = configuredBasket(contract);
  const basketId = parseBasketId(id);
  if (!address || basketId === null) return Response.json({ error: "Basket not found." }, { status: 404 });

  try {
    const basket = await readBasket(address, basketId);
    if (!basket) return Response.json({ error: "Basket not found." }, { status: 404 });
    return Response.json(basket, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The chain is temporarily unavailable." }, { status: 503 });
  }
}
