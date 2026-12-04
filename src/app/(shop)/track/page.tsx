import type { Metadata } from "next";
import { TrackForm } from "@/components/track-form";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Track order" };

export default function TrackPage() {
  return (
    <Container className="max-w-3xl py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Order status</p>
      <h1 className="mt-2 font-display text-5xl">Track your order</h1>
      <p className="mt-3 text-cocoa">Use the order number from your confirmation and the phone number you ordered with.</p>
      <div className="mt-8">
        <TrackForm />
      </div>
    </Container>
  );
}
