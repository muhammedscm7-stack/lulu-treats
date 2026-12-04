import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getOrders } from "@/lib/queries";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin/login");
  const orders = await getOrders();
  const pendingOrders = orders.filter((order) => order.status === "received").length;

  return (
    <AdminShell name={session.name} pendingOrders={pendingOrders}>
      {children}
    </AdminShell>
  );
}
