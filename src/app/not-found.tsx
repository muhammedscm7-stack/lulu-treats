import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Lulu Treats</p>
      <h1 className="mt-3 font-display text-5xl">That page has left the counter</h1>
      <p className="mt-3 max-w-md text-cocoa">The link may be old. The menu is still open.</p>
      <Link href="/menu" className={`${buttonClass()} mt-6`}>Browse the menu</Link>
    </main>
  );
}
