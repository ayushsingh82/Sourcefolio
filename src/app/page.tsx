import { Hero } from "@/components/landing/Hero";
import { Nav } from "@/components/landing/Nav";
import { AgentIdSection, Baskets, Faq, Finale, Footer, Safety, Statement, Steps } from "@/components/landing/Sections";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-[#fffdf5] font-sans text-[#17171a]">
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Steps />
        <AgentIdSection />
        <Baskets />
        <Safety />
        <Faq />
      </main>
      <Finale />
      <Footer />
    </div>
  );
}
