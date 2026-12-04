"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signOut } from "@/lib/actions/auth";
import { Logo } from "@/components/logo";
import { cx } from "@/lib/format";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Treats" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/settings", label: "Shop details" },
];

export function AdminShell({
  name,
  pendingOrders,
  children,
}: {
  name: string;
  pendingOrders: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function active(href: string) {
    return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  }

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setOpen(false)}
          className={cx(
            "flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium",
            active(link.href) ? "bg-blush text-chocolate" : "text-blush hover:bg-white/10",
          )}
        >
          {link.label}
          {link.href === "/admin/orders" && pendingOrders > 0 ? (
            <span className="rounded-full bg-petal px-2 py-0.5 text-[11px] text-white">{pendingOrders}</span>
          ) : null}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-dvh flex-1 bg-ivory">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-chocolate p-5 text-cream md:flex">
        <Logo tone="light" />
        <p className="mt-6 text-xs uppercase tracking-[0.18em] text-blush">Owner</p>
        <p className="mt-1 text-sm">{name}</p>
        <div className="mt-6">{nav}</div>
        <div className="mt-auto space-y-2 pt-6">
          <Link href="/" className="block rounded-full px-3 py-2 text-sm text-blush hover:bg-white/10">View shop</Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(async () => { await signOut(); router.push("/admin/login"); router.refresh(); })}
            className="block w-full rounded-full px-3 py-2 text-left text-sm text-blush hover:bg-white/10"
          >
            Sign out
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-chocolate/10 bg-cream px-4 py-3 md:hidden">
          <Logo />
          <button type="button" onClick={() => setOpen((value) => !value)} className="rounded-full bg-chocolate px-3 py-2 text-xs font-semibold text-cream">
            {open ? "Close" : "Menu"}
          </button>
        </header>
        {open ? <div className="bg-chocolate p-4 md:hidden">{nav}</div> : null}
        <div className="px-4 py-6 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
