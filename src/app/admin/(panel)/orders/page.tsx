import Link from "next/link";
import { formatGmd, formatWhen, fulfillmentLabel, statusLabel } from "@/lib/format";
import { getOrders } from "@/lib/queries";
import { OrderControls } from "@/components/admin/order-controls";

export default async function AdminOrdersPage() {
  const orders = await getOrders();
  return (
    <div>
      <h1 className="font-display text-4xl">Orders</h1>
      <p className="mt-2 mb-6 text-sm text-cocoa">Accept new orders, then move them through the kitchen.</p>
      <div className="space-y-4">
        {orders.length === 0 ? <p className="text-cocoa">No orders yet.</p> : null}
        {orders.map((order) => (
          <article key={order.id} className="rounded-[1.6rem] bg-white p-5 ring-1 ring-chocolate/10">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">{order.orderNumber}</h2>
                <p className="text-sm text-cocoa">{order.customerName} · {order.phone} · {formatWhen(order.createdAt)}</p>
                <p className="text-sm">{fulfillmentLabel(order.fulfillment)} · {formatGmd(order.total)} · {statusLabel(order.status, order.fulfillment)}</p>
              </div>
              <Link href={`/admin/orders/${order.id}`} className="text-sm font-semibold text-petal">Customer & items</Link>
            </div>
            <div className="mt-4 max-w-md">
              <OrderControls orderId={order.id} status={order.status} fulfillment={order.fulfillment} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
