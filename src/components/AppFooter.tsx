import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e7f5] px-5 py-4 text-xs text-[#6b6b73] sm:px-8">
      <p><span className="font-display text-sm font-semibold text-[#17171a]">Sourcefolio</span> · Stock baskets with receipts.</p>
      <nav aria-label="Footer" className="flex gap-4">
        <Link href="/" className="hover:underline">Home</Link>
        <Link href="/explore" className="hover:underline">Explore</Link>
        <Link href="/about" className="hover:underline">Agent ID and contract</Link>
      </nav>
    </footer>
  );
}
