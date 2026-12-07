"use client";

import Link from "next/link";
import { AgentIdBadge } from "@/components/AgentIdBadge";
import { ConnectButton } from "@/components/ConnectButton";
import { Logo } from "@/components/Logo";

const LINKS = [
  ["Dashboard", "/app", "M4 5h16v14H4zM14 5v14"],
  ["Explore", "/explore", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z"],
  ["My baskets", "/me", "M4 9h16l-1.5 10h-13zM8 9l4-5 4 5"],
  ["About", "/about", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5v.5"],
] as const;

type Section = (typeof LINKS)[number][1];

// Shared navigation for every app page: a sidebar on wide screens, a top bar on small ones.
// Pages leave room for it with `lg:pl-64`. The landing page keeps its own scroll nav.
export function AppNav({ active }: { active?: Section }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e7f5] bg-white px-5 py-3 lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-8 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
      <Link href="/" className="flex items-center gap-2.5 lg:px-2">
        <Logo size={34} />
        <span className="font-display text-xl font-semibold tracking-tight">Sourcefolio</span>
      </Link>
      <nav aria-label="Main" className="order-last flex w-full flex-wrap gap-1 lg:order-none lg:flex-col">
        {LINKS.map(([label, href, icon]) => {
          const current = active === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={`flex items-center gap-3 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors lg:rounded-xl lg:py-2.5 ${
                current ? "bg-[#0000FF] text-white" : "text-[#3d3d45] hover:bg-[#eef1ff]"
              }`}
            >
              <svg viewBox="0 0 24 24" className="hidden h-[18px] w-[18px] lg:block" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={icon} />
              </svg>
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center gap-2 lg:mt-auto lg:flex-col lg:items-stretch lg:border-t lg:border-[#e3e7f5] lg:pt-4 lg:text-center lg:[&>div]:items-stretch">
        <AgentIdBadge />
        <ConnectButton />
      </div>
    </header>
  );
}
