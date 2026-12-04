"use client";

import { buttonClass } from "@/components/ui";

export default function ShopError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-4xl text-chocolate">Something went wrong</h1>
      <p className="mt-3 text-cocoa">Please try that again. If it keeps happening, message the shop on WhatsApp.</p>
      <button type="button" className={`${buttonClass()} mt-6`} onClick={reset}>
        Try again
      </button>
    </div>
  );
}
