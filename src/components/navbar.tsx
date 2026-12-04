"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { useCart } from "@/components/providers";
import { whatsappLink } from "@/lib/format";
import type { SessionUser } from "@/lib/types";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/track", label: "Track order" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ session, whatsapp }: { session: SessionUser | null; whatsapp: string }) {
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const firstName = session?.name.split(" ")[0];

  return (
    <header className="sticky top-0 z-40 border-b border-chocolate/10 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-cocoa md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-petal">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={whatsappLink(whatsapp, "Hello Lulu Treats, I would like to place an order.")}
            className="hidden rounded-full bg-blush px-3 py-2 text-xs font-semibold text-chocolate hover:bg-rose sm:inline-flex"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
          <Link href="/account" className="hidden rounded-full px-3 py-2 text-sm font-medium hover:bg-white sm:inline-flex">
            {firstName ?? "Account"}
          </Link>
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full bg-chocolate px-3 py-2 text-sm font-semibold text-cream"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {ready && count > 0 ? (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-petal px-1 text-[11px] text-white">{count}</span>
            ) : null}
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-white md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-chocolate/10 bg-cream px-4 py-4 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-2xl px-3 py-3 text-base hover:bg-white">
                {link.label}
              </Link>
            ))}
            <Link href="/account" onClick={() => setOpen(false)} className="rounded-2xl px-3 py-3 text-base hover:bg-white">
              {session ? "Your account" : "Sign in"}
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
