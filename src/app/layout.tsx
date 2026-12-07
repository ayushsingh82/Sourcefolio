import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const displayFont = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const accentFont = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: "italic" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteOrigin = process.env.SITE_URL?.trim();
const metadataBase = siteOrigin ? new URL(siteOrigin) : undefined;
if (metadataBase && (
  !["https:", "http:"].includes(metadataBase.protocol) ||
  metadataBase.username || metadataBase.password ||
  metadataBase.pathname !== "/" || metadataBase.search || metadataBase.hash
)) {
  throw new Error("SITE_URL must be an HTTP(S) origin, for example https://sourcefolio.example.");
}

export const metadata: Metadata = {
  metadataBase,
  title: "Sourcefolio",
  description:
    "Your feed is your basket, and your agent builds it. Draft baskets of tokenized stocks from X posts and publish them onchain under your Agent ID.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${displayFont.variable} ${accentFont.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
