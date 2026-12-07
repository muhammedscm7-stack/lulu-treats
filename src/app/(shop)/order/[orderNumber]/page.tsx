import type { Metadata } from "next";
import Link from "next/link";
import { formatGmd, formatWhen, fulfillmentLabel, paymentLabel, statusLabel } from "@/lib/format";
import { getOrderByNumber, getSettings } from "@/lib/queries";
import { OrderTimeline } from "@/components/order-timeline";
import { buttonClass, Container } from "@/components/ui";

export const metadata: Metadata = { title: "Order confirmation" };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const [{ orderNumber }, query] = await Promise.all([params, searchParams]);
  const [order, settings] = await Promise.all([getOrderByNumber(orderNumber), getSettings()]);

  if (!order) {
    return (
      <Container className="py-20 text-center">
        <h1 className="font-display text-4xl">We could not find that order</h1>
        <Link href="/track" className={`${buttonClass()} mt-6`}>Track an order</Link>
      </Container>
    );
  }

  return (
    <Container className="max-w-3xl py-12">
      {query.placed === "1" ? (
        <p className="mb-6 rounded-3xl bg-blush px-5 py-4 text-sm font-medium text-chocolate">
          Order received. Save your order number — you will need it to check the status.
        </p>
      ) : null}
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">{statusLabel(order.status, order.fulfillment)}</p>
      <h1 className="mt-2 font-display text-5xl">{order.orderNumber}</h1>
      <p className="mt-2 text-cocoa">Placed {formatWhen(order.createdAt)} for {order.customerName}</p>
      <div className="mt-8">
        <OrderTimeline status={order.status} fulfillment={order.fulfillment} />
      </div>
      <div className="mt-8 overflow-hidden rounded-[1.6rem] bg-foam ring-1 ring-chocolate/10">
        <ul className="divide-y divide-chocolate/10">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.name}`} className="flex items-center justify-between gap-3 px-5 py-4 text-sm">
              <span>{item.quantity} × {item.name}</span>
              <span>{formatGmd(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-chocolate/10 px-5 py-4 text-sm text-cocoa">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatGmd(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryFee === 0 ? "Free" : formatGmd(order.deliveryFee)}</dd></div>
          {order.discount > 0 ? (
            <div className="flex justify-between"><dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd>-{formatGmd(order.discount)}</dd></div>
          ) : null}
          <div className="flex justify-between text-base font-semibold text-chocolate"><dt>Total</dt><dd>{formatGmd(order.total)}</dd></div>
        </dl>
      </div>
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-4 ring-1 ring-chocolate/10"><dt className="text-cocoa">Fulfilment</dt><dd className="mt-1 font-medium">{fulfillmentLabel(order.fulfillment)}</dd><dd className="text-cocoa">{order.address}</dd></div>
        <div className="rounded-3xl bg-white p-4 ring-1 ring-chocolate/10">
          <dt className="text-cocoa">Payment</dt>
          <dd className="mt-1 font-medium">{paymentLabel(order.paymentMethod)}</dd>
          {order.paymentMethod === "mobile_money" ? (
            <dd className="mt-2 text-cocoa">Send {formatGmd(order.total)} to {settings.mobileMoneyNumber} in the Wave app. Put {order.orderNumber} in the payment note.</dd>
          ) : (
            <dd className="text-cocoa">{order.phone}</dd>
          )}
        </div>
      </dl>
      {order.notes ? <p className="mt-4 text-sm text-cocoa">Notes: {order.notes}</p> : null}
      <Link href="/track" className={`${buttonClass("secondary")} mt-8`}>Check this order later</Link>
    </Container>
  );
}
