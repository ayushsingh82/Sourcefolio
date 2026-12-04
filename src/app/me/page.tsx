import type { Metadata } from "next";
import { AppNav } from "@/components/AppNav";
import { MyBaskets } from "@/components/MyBaskets";
import { RiskNotice } from "@/components/RiskNotice";

export const metadata: Metadata = { title: "My baskets · Agent Baskets" };

export default function MePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fffdf5]">
      <AppNav active="/me" />
      <main className="mx-auto w-full max-w-3xl space-y-5 p-5 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">My baskets</h1>
        <MyBaskets />
        <RiskNotice />
      </main>
    </div>
  );
}
