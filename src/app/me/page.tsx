import type { Metadata } from "next";
import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { MyBaskets } from "@/components/MyBaskets";
import { RiskNotice } from "@/components/RiskNotice";

export const metadata: Metadata = { title: "My baskets · Sourcefolio" };

export default function MePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fdfdfc] lg:pl-64">
      <AppNav active="/me" />
      <main className="mx-auto w-full max-w-3xl space-y-5 p-5 sm:p-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My baskets</h1>
          <p className="mt-1 text-[#6b6b73]">Everything you have published or copied with this wallet.</p>
        </div>
        <MyBaskets />
        <RiskNotice />
      </main>
      <AppFooter />
    </div>
  );
}
