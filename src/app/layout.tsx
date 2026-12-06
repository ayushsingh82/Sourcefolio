import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteOrigin = process.env.SITE_URL?.trim();
const metadataBase = siteOrigin ? new URL(siteOrigin) : undefined;
if (metadataBase && (
  !["https:", "http:"].includes(metadataBase.protocol) ||
  metadataBase.username || metadataBase.password ||
  metadataBase.pathname !== "/" || metadataBase.search || metadataBase.hash
)) {
  throw new Error("SITE_URL must be an HTTP(S) origin, for example https://agent-baskets.example.");
}

export const metadata: Metadata = {
  metadataBase,
  title: "Agent Baskets",
  description:
    "Your feed is your basket, and your agent builds it. Draft baskets of tokenized stocks from X posts and publish them onchain under your Agent ID.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
