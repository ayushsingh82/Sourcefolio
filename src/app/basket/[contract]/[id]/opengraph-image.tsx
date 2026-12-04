import { configuredBasket, parseBasketId } from "@/lib/chain";
import { ogCard, ogSize } from "@/lib/ogCard";
import { readBasket } from "@/lib/published";

export const alt = "A published Agent Baskets allocation";
export const size = ogSize;
export const contentType = "image/png";

// Other people's wallets are always shown truncated.
const short = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;

export default async function Image({ params }: { params: Promise<{ contract: string; id: string }> }) {
  const { contract, id } = await params;
  const address = configuredBasket(contract);
  const basketId = parseBasketId(id);
  const basket = address && basketId !== null ? await readBasket(address, basketId).catch(() => null) : null;
  if (!basket) return ogCard({ kicker: `Basket #${id}`, title: "A published research basket", footer: "Open to see weights and sources" });

  return ogCard({
    kicker: `Basket #${basket.id}`,
    title: basket.title,
    positions: basket.positions.map((position) => ({ label: position.ticker ?? short(position.token), pct: position.pct })),
    footer: `By ${short(basket.author)} · ${basket.copyCount} ${basket.copyCount === "1" ? "copy" : "copies"}`,
  });
}
