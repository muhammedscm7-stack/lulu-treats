import Link from "next/link";
import { notFound } from "next/navigation";
import { formatGmd, formatWhen, fulfillmentLabel, paymentLabel } from "@/lib/format";
import { getOrder } from "@/lib/queries";
import { OrderControls } from "@/components/admin/order-controls";
import { OrderTimeline } from "@/components/order-timeline";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/orders" className="text-sm font-semibold text-petal">All orders</Link>
      <h1 className="mt-2 font-display text-4xl">{order.orderNumber}</h1>
      <p className="mt-1 text-sm text-cocoa">{formatWhen(order.createdAt)}</p>
      <div className="mt-6">
        <OrderTimeline status={order.status} fulfillment={order.fulfillment} />
      </div>
      <div className="mt-6 max-w-md">
        <OrderControls orderId={order.id} status={order.status} fulfillment={order.fulfillment} />
      </div>
      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-chocolate/10">
          <h2 className="font-semibold">Customer</h2>
          <p className="mt-2">{order.customerName}</p>
          <p><a className="text-petal" href={`tel:${order.phone.replace(/\s/g, "")}`}>{order.phone}</a></p>
          <p>{order.email || "No email"}</p>
          <p className="mt-2 text-sm text-cocoa">{fulfillmentLabel(order.fulfillment)}</p>
          <p className="text-sm">{order.address}</p>
          {order.notes ? <p className="mt-2 text-sm">Notes: {order.notes}</p> : null}
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-chocolate/10">
          <h2 className="font-semibold">Payment</h2>
          <p className="mt-2">{paymentLabel(order.paymentMethod)}</p>
          <p className="text-sm text-cocoa">Subtotal {formatGmd(order.subtotal)}</p>
          <p className="text-sm text-cocoa">Delivery {formatGmd(order.deliveryFee)}</p>
          <p className="text-sm text-cocoa">Discount {formatGmd(order.discount)} {order.couponCode ? `(${order.couponCode})` : ""}</p>
          <p className="mt-2 font-display text-3xl">{formatGmd(order.total)}</p>
        </div>
      </section>
      <ul className="mt-4 divide-y divide-chocolate/10 rounded-3xl bg-white ring-1 ring-chocolate/10">
        {order.items.map((item) => (
          <li key={`${item.productId}-${item.name}`} className="flex justify-between px-5 py-3 text-sm">
            <span>{item.quantity} × {item.name}</span>
            <span>{formatGmd(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
