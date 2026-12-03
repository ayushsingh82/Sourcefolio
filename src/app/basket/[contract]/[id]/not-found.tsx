import Link from "next/link";

export default function MissingBasket() {
  return (
    <section className="space-y-3 rounded-[28px] bg-white p-6 ring-1 ring-[#f0e3b0]">
      <h1 className="text-2xl font-semibold">Basket not found</h1>
      <p>Check the link. A recently signed basket may take a moment to become readable.</p>
      <Link href="/explore" className="underline">Browse recent baskets</Link>
    </section>
  );
}
