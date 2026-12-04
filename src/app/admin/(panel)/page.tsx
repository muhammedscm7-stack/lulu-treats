import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/db";
import { formatGmd, formatWhen, statusLabel } from "@/lib/format";
import { getCustomers, getMessages, getOrders, getSettings } from "@/lib/queries";
import { customerRollup, salesSummary } from "@/lib/stats";
import { MessageInbox } from "@/components/admin/message-inbox";

export default async function AdminHomePage() {
  const [orders, messages, customers, settings] = await Promise.all([
    getOrders(),
    getMessages(),
    getCustomers(),
    getSettings(),
  ]);
  const summary = salesSummary(orders);
  const people = customerRollup(orders);
  const peak = Math.max(...summary.days.map((day) => day.total), 1);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-petal">Kitchen</p>
        <h1 className="mt-1 font-display text-4xl">Today at Lulu Treats</h1>
      </div>
      {!isSupabaseConfigured() ? (
        <p className="rounded-3xl bg-blush/60 px-4 py-3 text-sm text-chocolate">
          Orders are being saved on this computer. Add your Supabase keys to keep them online. The setup is in the project README.
        </p>
      ) : null}
      {settings.ownerPasswordIsDefault ? (
        <p className="rounded-3xl bg-white px-4 py-3 text-sm ring-1 ring-chocolate/10">
          The owner password is still the default. Change it in <Link href="/admin/settings" className="font-semibold text-petal">Shop details</Link> before sharing this site. Also update the phone, address and social links.
        </p>
      ) : null}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Sales", formatGmd(summary.sales)],
          ["Orders", String(summary.orderCount)],
          ["Awaiting you", String(summary.pending)],
          ["Delivered", String(summary.delivered)],
        ].map(([label, value]) => (
          <article key={label} className="rounded-3xl bg-white p-5 ring-1 ring-chocolate/10">
            <p className="text-xs uppercase tracking-[0.16em] text-cocoa">{label}</p>
            <p className="mt-2 font-display text-3xl">{value}</p>
          </article>
        ))}
      </section>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-chocolate/10">
        <h2 className="font-display text-2xl">Last 7 days</h2>
        <div className="mt-4 flex h-36 items-end gap-3">
          {summary.days.map((day) => (
            <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-24 w-full items-end">
                <div className="w-full rounded-t-xl bg-chocolate" style={{ height: `${Math.max(8, (day.total / peak) * 100)}%` }} />
              </div>
              <span className="text-[11px] text-cocoa">{day.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-cocoa">{summary.todayOrders} orders placed today · {customers.length} registered customers</p>
      </section>
      <section className="grid gap-6 xl:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-2xl">Incoming orders</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-petal">All orders</Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <Link key={order.id} href={`/admin/orders/${order.id}`} className="block rounded-3xl bg-white p-4 ring-1 ring-chocolate/10">
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-cocoa">{order.customerName} · {formatWhen(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatGmd(order.total)}</p>
                    <p className="text-xs text-petal">{statusLabel(order.status, order.fulfillment)}</p>
                  </div>
                </div>
              </Link>
            ))}
            {orders.length === 0 ? <p className="text-sm text-cocoa">No orders yet.</p> : null}
          </div>
        </div>
        <div>
          <h2 className="mb-3 font-display text-2xl">Messages</h2>
          <MessageInbox messages={messages.slice(0, 6)} />
        </div>
      </section>
      <section>
        <h2 className="mb-3 font-display text-2xl">Customers</h2>
        {people.length === 0 ? (
          <p className="text-sm text-cocoa">Customer details appear here after the first order.</p>
        ) : (
          <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-chocolate/10">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-cocoa">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Orders</th>
                  <th className="px-4 py-3 font-medium">Spend</th>
                </tr>
              </thead>
              <tbody>
                {people.slice(0, 8).map((person) => (
                  <tr key={`${person.phone}-${person.name}`} className="border-t border-chocolate/10">
                    <td className="px-4 py-3">{person.name}</td>
                    <td className="px-4 py-3">{person.phone}</td>
                    <td className="px-4 py-3">{person.email || "—"}</td>
                    <td className="px-4 py-3">{person.orders}</td>
                    <td className="px-4 py-3">{formatGmd(person.spend)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
