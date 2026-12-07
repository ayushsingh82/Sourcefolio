import Link from "next/link";
import { AppNav } from "@/components/AppNav";
import { EmptyState } from "@/components/States";

export default function MissingBasket() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fdfdfc] lg:pl-64">
      <AppNav />
      <main className="mx-auto w-full max-w-3xl p-4 sm:p-8">
        <EmptyState title="Basket not found" action={<Link href="/explore" className="underline">Browse recent baskets</Link>}>
          Check the link. A recently signed basket may take a moment to become readable.
        </EmptyState>
      </main>
    </div>
  );
}
