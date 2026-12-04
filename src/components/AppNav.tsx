"use client";

import Link from "next/link";
import { AgentIdBadge } from "@/components/AgentIdBadge";
import { ConnectButton } from "@/components/ConnectButton";
import { Logo } from "@/components/Logo";

const LINKS = [
  ["Desk", "/desk"],
  ["Explore", "/explore"],
  ["My baskets", "/me"],
  ["About", "/about"],
] as const;

// Shared header for every app page (the landing page keeps its own scroll nav).
type Section = (typeof LINKS)[number][1];

export function AppNav({ active }: { active?: Section }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e3b0] bg-white px-5 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={30} />
          <span className="font-semibold">Agent Baskets</span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-1">
          {LINKS.map(([label, href]) => {
            const current = active === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  current ? "bg-[#fff3c4] text-[#17171a]" : "text-[#3d3a2c] hover:bg-black/5"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex items-center gap-2"><AgentIdBadge /><ConnectButton /></div>
    </header>
  );
}
