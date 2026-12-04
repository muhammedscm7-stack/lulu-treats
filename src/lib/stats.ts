import type { Order } from "@/lib/types";

function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function salesSummary(orders: Order[]) {
  const active = orders.filter((order) => order.status !== "rejected");
  const sales = active.reduce((sum, order) => sum + order.total, 0);
  const todayStart = startOfUtcDay().toISOString();
  const todayOrders = orders.filter((order) => order.createdAt >= todayStart).length;
  const pending = orders.filter((order) => order.status === "received").length;
  const delivered = orders.filter((order) => order.status === "delivered").length;

  const days = Array.from({ length: 7 }, (_, index) => {
    const day = startOfUtcDay();
    day.setUTCDate(day.getUTCDate() - (6 - index));
    const next = new Date(day);
    next.setUTCDate(day.getUTCDate() + 1);
    const total = active
      .filter((order) => order.createdAt >= day.toISOString() && order.createdAt < next.toISOString())
      .reduce((sum, order) => sum + order.total, 0);
    const label = new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      timeZone: "Africa/Banjul",
    }).format(day);
    return { label, total };
  });

  return {
    sales,
    orderCount: orders.length,
    activeOrders: active.length,
    todayOrders,
    pending,
    delivered,
    days,
  };
}

export function customerRollup(orders: Order[]) {
  const map = new Map<string, { name: string; phone: string; email: string; orders: number; spend: number }>();
  for (const order of orders) {
    if (order.status === "rejected") continue;
    const key = order.phone.replace(/\D/g, "") || order.email || order.customerName;
    const current = map.get(key) ?? {
      name: order.customerName,
      phone: order.phone,
      email: order.email,
      orders: 0,
      spend: 0,
    };
    current.orders += 1;
    current.spend += order.total;
    current.name = order.customerName;
    current.email = order.email || current.email;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.spend - a.spend);
}
