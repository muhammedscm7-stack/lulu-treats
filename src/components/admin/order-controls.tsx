"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setOrderStatus } from "@/lib/actions/admin";
import { statusLabel } from "@/lib/format";
import type { Fulfillment, OrderStatus } from "@/lib/types";
import { Notice } from "@/components/ui";

const statuses: OrderStatus[] = ["received", "preparing", "ready", "out_for_delivery", "delivered", "rejected"];

export function OrderControls({
  orderId,
  status,
  fulfillment,
}: {
  orderId: string;
  status: OrderStatus;
  fulfillment: Fulfillment;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function update(next: OrderStatus) {
    setError("");
    startTransition(async () => {
      const result = await setOrderStatus(orderId, next);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {error ? <Notice>{error}</Notice> : null}
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Status</span>
        <select
          value={status}
          disabled={pending}
          onChange={(event) => update(event.target.value as OrderStatus)}
          className="w-full rounded-2xl border border-chocolate/15 bg-white px-3 py-2"
        >
          {statuses.map((item) => (
            <option key={item} value={item}>{statusLabel(item, fulfillment)}</option>
          ))}
        </select>
      </label>
      {status === "received" ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={pending} onClick={() => update("preparing")} className="rounded-full bg-chocolate px-4 py-2 text-sm font-semibold text-cream">
            Accept order
          </button>
          <button type="button" disabled={pending} onClick={() => update("rejected")} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-petal ring-1 ring-petal/30">
            Reject order
          </button>
        </div>
      ) : null}
    </div>
  );
}
