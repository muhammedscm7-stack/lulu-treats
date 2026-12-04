import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  title: {
    default: "LULU TREATS",
    template: "%s · LULU TREATS",
  },
  description: "Freshly made treats, delivered straight to your door.",
  openGraph: {
    title: "LULU TREATS",
    description: "A little sweetness goes a long way. Freshly made treats from Serrekunda.",
    images: [
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80",
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#fff8f3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} h-full`} data-scroll-behavior="smooth">
      <body className="min-h-dvh font-sans text-chocolate antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
