import Link from "next/link";
import { Clock, Facebook, Instagram, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { socialUrl, whatsappLink } from "@/lib/format";
import type { ShopSettings } from "@/lib/types";

export function Footer({ settings }: { settings: ShopSettings }) {
  const instagram = socialUrl(settings.instagram, "instagram");
  const facebook = socialUrl(settings.facebook, "facebook");

  return (
    <footer className="mt-20 border-t border-chocolate/10 bg-chocolate text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-sm leading-6 text-blush/90">
            A little sweetness, baked in Serrekunda and delivered while it is still at its best.
          </p>
        </div>
        <div className="space-y-3 text-sm text-blush">
          <p className="font-semibold uppercase tracking-[0.18em] text-cream">Visit</p>
          <p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {settings.address}</p>
          <p className="flex gap-2 whitespace-pre-line"><Clock className="mt-0.5 h-4 w-4 shrink-0" /> {settings.hours}</p>
          <p className="flex gap-2">
            <Phone className="mt-0.5 h-4 w-4 shrink-0" />
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-white">{settings.phone}</a>
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-semibold uppercase tracking-[0.18em]">The shop</p>
          <div className="flex flex-col gap-2 text-blush">
            <Link href="/menu" className="hover:text-white">Dessert menu</Link>
            <Link href="/track" className="hover:text-white">Track an order</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
            <Link href="/account" className="hover:text-white">Your orders</Link>
            <Link href="/admin/login" className="hover:text-white">Owner login</Link>
          </div>
          <div className="flex gap-3 pt-3">
            {instagram ? (
              <a href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                <Instagram className="h-4 w-4" />
              </a>
            ) : null}
            {facebook ? (
              <a href={facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                <Facebook className="h-4 w-4" />
              </a>
            ) : null}
            <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="grid h-10 place-items-center rounded-full bg-blush px-4 text-xs font-semibold text-chocolate">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-blush/80">
        © {new Date().getFullYear()} LULU TREATS. Prices in Gambian dalasi.
      </div>
    </footer>
  );
}
