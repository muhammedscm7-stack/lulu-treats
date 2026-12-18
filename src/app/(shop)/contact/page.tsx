import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Facebook, Instagram, MapPin, Phone } from "lucide-react";
import { socialUrl, whatsappLink } from "@/lib/format";
import { getSettings } from "@/lib/queries";
import { ContactForm } from "@/components/contact-form";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSettings();
  const instagram = socialUrl(settings.instagram, "instagram");
  const facebook = socialUrl(settings.facebook, "facebook");

  return (
    <Container className="py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Contact</p>
      <h1 className="mt-2 font-display text-5xl">We are easy to find.</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4 rounded-[1.7rem] bg-chocolate p-6 text-cream">
          <p className="flex gap-3"><MapPin className="mt-1 h-4 w-4 text-blush" /> {settings.address}</p>
          <p className="flex gap-3 whitespace-pre-line"><Clock className="mt-1 h-4 w-4 text-blush" /> {settings.hours}</p>
          <p className="flex gap-3"><Phone className="mt-1 h-4 w-4 text-blush" /> <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></p>
          <p><a className="text-blush underline" href={`mailto:${settings.email}`}>{settings.email}</a></p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href={whatsappLink(settings.whatsapp)} className="rounded-full bg-blush px-4 py-2 text-sm font-semibold text-chocolate" target="_blank" rel="noreferrer">WhatsApp</a>
            {instagram ? <a href={instagram} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm" target="_blank" rel="noreferrer"><Instagram className="h-4 w-4" /> Instagram</a> : null}
            {facebook ? <a href={facebook} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm" target="_blank" rel="noreferrer"><Facebook className="h-4 w-4" /> Facebook</a> : null}
          </div>
        </div>
        <div className="rounded-[1.7rem] bg-foam p-6 shadow-card ring-1 ring-chocolate/10">
          <h2 className="font-display text-3xl">Send a note</h2>
          <div className="mt-4">
            <ContactForm />
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-col items-center gap-6 rounded-[1.7rem] bg-foam p-6 text-center shadow-card ring-1 ring-chocolate/10 sm:flex-row sm:p-8 sm:text-left">
        <Image
          src="/lulu-treats-qr.png"
          alt="QR code that opens the LULU TREATS shop"
          width={220}
          height={220}
          unoptimized
          className="h-52 w-52 shrink-0 rounded-2xl bg-white p-2"
        />
        <div>
          <h2 className="font-display text-3xl">Scan to order</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-cocoa">
            Point a phone camera at this code and it opens the shop. Print it for the counter, or send the picture on WhatsApp.
          </p>
          <a href="/lulu-treats-qr.png" download="lulu-treats-qr.png" className="mt-4 inline-block text-sm font-semibold text-petal underline">
            Download the QR code
          </a>
        </div>
      </div>
    </Container>
  );
}
