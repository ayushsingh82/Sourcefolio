import Image from "next/image";
import { BSTOCK_BY_TICKER } from "@/lib/bstocks";

// Brand marks from Simple Icons, stored as full-circle SVGs in public/stocks. Marks belong to their owners and only identify the asset.
export function StockLogo({ ticker, size = 16, className = "" }: { ticker: string; size?: number; className?: string }) {
  const symbol = ticker.replace("$", "");
  if (!BSTOCK_BY_TICKER.has(symbol)) return null;
  return <Image src={`/stocks/${symbol}.svg`} alt="" width={size} height={size} className={`inline-block shrink-0 rounded-full ${className}`} />;
}
