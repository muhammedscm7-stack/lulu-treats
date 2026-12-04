"use client";

import { useState, useTransition } from "react";
import { trackOrder } from "@/lib/actions/shop";
import { formatGmd, formatWhen, fulfillmentLabel, paymentLabel, statusLabel } from "@/lib/format";
import type { Order } from "@/lib/types";
import { OrderTimeline } from "@/components/order-timeline";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function TrackForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await trackOrder({ orderNumber, phone });
      if (!result.ok || !result.data) {
        setOrder(null);
        setError(result.ok ? "We couldn't find that order." : result.error);
        return;
      }
      setOrder(result.data);
    });
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="space-y-4 rounded-[1.7rem] bg-foam p-5 shadow-card ring-1 ring-chocolate/10 sm:p-7">
        {error ? <Notice>{error}</Notice> : null}
        <Field label="Order number" hint="It looks like LT-251204-AB12C.">
          <input className={fieldClass} value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} required />
        </Field>
        <Field label="Phone number used on the order">
          <input className={fieldClass} value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" required />
        </Field>
        <Button type="submit" disabled={pending}>{pending ? "Looking up..." : "Check status"}</Button>
      </form>
      {order ? (
        <section className="rounded-[1.7rem] bg-white p-5 shadow-card ring-1 ring-chocolate/10 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-petal">{statusLabel(order.status, order.fulfillment)}</p>
          <h2 className="mt-2 font-display text-4xl">{order.orderNumber}</h2>
          <p className="mt-2 text-sm text-cocoa">Placed {formatWhen(order.createdAt)} · {formatGmd(order.total)}</p>
          <div className="mt-6">
            <OrderTimeline status={order.status} fulfillment={order.fulfillment} />
          </div>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-cocoa">Fulfilment</dt><dd>{fulfillmentLabel(order.fulfillment)}</dd></div>
            <div><dt className="text-cocoa">Payment</dt><dd>{paymentLabel(order.paymentMethod)}</dd></div>
            <div className="sm:col-span-2"><dt className="text-cocoa">Address</dt><dd>{order.address}</dd></div>
          </dl>
        </section>
      ) : null}
    </div>
  );
}
