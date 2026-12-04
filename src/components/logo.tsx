import Link from "next/link";
import { cx } from "@/lib/format";

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link href="/" className={cx("inline-flex items-center gap-2.5", className)}>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-chocolate font-display text-lg text-blush">L</span>
      <span className="leading-none">
        <span className={cx("block font-display text-[1.15rem] tracking-[0.16em]", tone === "light" ? "text-cream" : "text-chocolate")}>
          LULU TREATS
        </span>
        <span className={cx("mt-1 block text-[10px] uppercase tracking-[0.22em]", tone === "light" ? "text-blush" : "text-petal")}>
          Serrekunda
        </span>
      </span>
    </Link>
  );
}
