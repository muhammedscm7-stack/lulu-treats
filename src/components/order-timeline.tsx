import { statusLabel } from "@/lib/format";
import type { Fulfillment, OrderStatus } from "@/lib/types";

const flow: OrderStatus[] = ["received", "preparing", "ready", "out_for_delivery", "delivered"];

export function OrderTimeline({ status, fulfillment }: { status: OrderStatus; fulfillment: Fulfillment }) {
  if (status === "rejected") {
    return (
      <p className="rounded-2xl bg-petal/10 px-4 py-3 text-sm text-petal">
        This order was not accepted. If you have already paid, please contact the shop.
      </p>
    );
  }

  const steps = fulfillment === "collection" ? flow.filter((step) => step !== "out_for_delivery") : flow;
  const current = steps.indexOf(status);

  return (
    <ol className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, index) => {
        const done = current >= index;
        return (
          <li key={step} className="flex items-center gap-3 sm:flex-col sm:items-start">
            <span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-semibold ${done ? "bg-chocolate text-cream" : "bg-ivory text-cocoa/50"}`}>
              {index + 1}
            </span>
            <span className={`text-sm ${done ? "font-medium text-chocolate" : "text-cocoa/60"}`}>
              {statusLabel(step, fulfillment)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
