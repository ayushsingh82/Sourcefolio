import { ogCard, ogSize } from "@/lib/ogCard";

export const alt = "Agent Baskets: sourced bStocks baskets from your X feed, published on BNB Smart Chain";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Research Desk",
    title: "Your feed is your basket, and your agent builds it.",
    footer: "Publish and copy with your Agent ID",
  });
}
