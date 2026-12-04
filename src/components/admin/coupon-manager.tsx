"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCoupon, saveCoupon } from "@/lib/actions/admin";
import { formatGmd } from "@/lib/format";
import type { Coupon } from "@/lib/types";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function CouponManager({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Coupon | "new" | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const current = editing && editing !== "new" ? editing : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
      <div className="space-y-3">
        <Button type="button" onClick={() => setEditing("new")}>New coupon</Button>
        {coupons.map((coupon) => (
          <article key={coupon.id} className="rounded-3xl bg-white p-4 ring-1 ring-chocolate/10">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl">{coupon.code}</h3>
                <p className="text-sm text-cocoa">
                  {coupon.type === "percent" ? `${coupon.value}% off` : `${formatGmd(coupon.value)} off`} · minimum {formatGmd(coupon.minOrder)} · {coupon.active ? "Active" : "Paused"}
                </p>
              </div>
              <div className="flex gap-3 text-xs font-semibold">
                <button type="button" onClick={() => setEditing(coupon)}>Edit</button>
                <button
                  type="button"
                  className="text-petal"
                  onClick={() => startTransition(async () => {
                    const result = await deleteCoupon(coupon.id);
                    if (!result.ok) setError(result.error);
                    else router.refresh();
                  })}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {editing ? (
        <form
          key={current?.id ?? "new"}
          className="h-fit space-y-4 rounded-[1.6rem] bg-white p-5 ring-1 ring-chocolate/10"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setError("");
            startTransition(async () => {
              const result = await saveCoupon({
                id: current?.id,
                code: String(data.get("code")),
                type: String(data.get("type")) as "percent" | "fixed",
                value: Number(data.get("value")),
                minOrder: Number(data.get("minOrder")),
                active: data.get("active") === "on",
                expiresAt: String(data.get("expiresAt") || "") || null,
              });
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setEditing(null);
              router.refresh();
            });
          }}
        >
          <h2 className="font-display text-3xl">{current ? "Edit coupon" : "New coupon"}</h2>
          {error ? <Notice>{error}</Notice> : null}
          <Field label="Code"><input name="code" defaultValue={current?.code ?? ""} className={fieldClass} required /></Field>
          <Field label="Type">
            <select name="type" defaultValue={current?.type ?? "percent"} className={fieldClass}>
              <option value="percent">Percentage</option>
              <option value="fixed">Fixed amount (GMD)</option>
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Value"><input name="value" type="number" min="1" defaultValue={current?.value ?? 10} className={fieldClass} required /></Field>
            <Field label="Minimum order"><input name="minOrder" type="number" min="0" defaultValue={current?.minOrder ?? 0} className={fieldClass} required /></Field>
          </div>
          <Field label="Expires" hint="Optional.">
            <input name="expiresAt" type="date" defaultValue={current?.expiresAt?.slice(0, 10) ?? ""} className={fieldClass} />
          </Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={current?.active ?? true} /> Active</label>
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save coupon"}</Button>
        </form>
      ) : null}
    </div>
  );
}
