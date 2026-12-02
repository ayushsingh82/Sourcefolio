"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";

const LINKS = [
  ["How it works", "#how"],
  ["Agent ID", "#agent-id"],
  ["Baskets", "#baskets"],
  ["Safety", "#safety"],
  ["FAQ", "#faq"],
] as const;

// Clear over the yellow hero; a floating white glass pill once scrolled.
export function Nav() {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2.5 md:px-4">
      <header
        className={`pointer-events-auto flex w-full items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          stuck
            ? "mt-3 max-w-[1200px] rounded-full bg-white/85 px-4 py-2.5 shadow-[0_8px_30px_rgba(60,40,0,0.14)] ring-1 ring-black/5 backdrop-blur-xl"
            : "mt-0 max-w-full px-4 py-5 md:px-10"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5 text-[#17171a]">
          <Logo size={36} />
          <span className="text-xl font-semibold tracking-tight">Agent Baskets</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="rounded-full px-4 py-2 text-sm font-medium text-[#3d3a2c] transition-colors hover:bg-black/5 hover:text-[#17171a]">
              {label}
            </a>
          ))}
        </nav>
        <Link href="/desk" className="rounded-full bg-[#17171a] px-5 py-2.5 text-sm font-semibold text-[#F0B90B] transition-colors hover:bg-[#2c2c30]">
          Open the Desk
        </Link>
      </header>
    </div>
  );
}
