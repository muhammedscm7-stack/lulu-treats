import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/format";

export function buttonClass(variant: "primary" | "secondary" | "ghost" | "danger" = "primary") {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
  if (variant === "secondary") return cx(base, "border border-chocolate/15 bg-white text-chocolate hover:bg-blush/50");
  if (variant === "ghost") return cx(base, "px-3 text-chocolate hover:bg-chocolate/5");
  if (variant === "danger") return cx(base, "bg-white text-petal ring-1 ring-petal/30 hover:bg-petal hover:text-white");
  return cx(base, "bg-chocolate text-cream hover:bg-cocoa");
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return <button className={cx(buttonClass(variant), className)} {...props} />;
}

export const fieldClass =
  "w-full rounded-2xl border border-chocolate/15 bg-white px-4 py-3 text-base text-chocolate outline-none transition placeholder:text-cocoa/40 focus:border-petal";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-chocolate">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-xs leading-5 text-cocoa/70">{hint}</span> : null}
    </label>
  );
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
}

export function Notice({ tone = "error", children }: { tone?: "error" | "success"; children: ReactNode }) {
  return (
    <p
      className={cx(
        "rounded-2xl px-4 py-3 text-sm",
        tone === "success" ? "bg-blush/70 text-chocolate" : "bg-petal/10 text-petal",
      )}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}
