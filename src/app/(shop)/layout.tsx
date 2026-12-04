import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/queries";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-chocolate focus:px-4 focus:py-2 focus:text-cream">
        Skip to content
      </a>
      {settings.announcement ? (
        <p className="bg-chocolate px-4 py-2 text-center text-xs tracking-wide text-blush">{settings.announcement}</p>
      ) : null}
      <Navbar session={session} whatsapp={settings.whatsapp} />
      <main id="main" className="flex-1 pb-24">{children}</main>
      <Footer settings={settings} />
      <WhatsAppButton number={settings.whatsapp} />
    </div>
  );
}
