"use client";

import Link from "next/link";
import { quote } from "@/lib/catalog";
import { formatGmd } from "@/lib/format";
import type { Product, ShopSettings } from "@/lib/types";
import { CouponBox } from "@/components/coupon-box";
import { ProductImage } from "@/components/product-image";
import { useCart } from "@/components/providers";
import { Quantity } from "@/components/quantity";
import { buttonClass } from "@/components/ui";

export function CartView({ products, settings }: { products: Product[]; settings: ShopSettings }) {
  const { items, ready, setQuantity, removeItem, coupon } = useCart();

  if (!ready) {
    return <div className="h-64 animate-pulse rounded-[1.7rem] bg-white" />;
  }

  const lines = items.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId) ?? null,
  }));
  const blocked = lines.some((line) => !line.product || !line.product.available);
  const subtotal = lines.reduce((sum, line) => {
    if (!line.product || !line.product.available) return sum;
    return sum + line.product.price * line.quantity;
  }, 0);
  const priced = quote({ subtotal, fulfillment: "delivery", settings, coupon });

  if (lines.length === 0) {
    return (
      <div className="rounded-[1.8rem] bg-foam px-6 py-16 text-center shadow-card ring-1 ring-chocolate/10">
        <p className="font-display text-4xl text-chocolate">Your cart is waiting</p>
        <p className="mx-auto mt-3 max-w-md text-cocoa">Add a cake, a box of cookies, or something small and sweet.</p>
        <Link href="/menu" className={`${buttonClass()} mt-6`}>
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
      <div className="space-y-4">
        {lines.map((line) => (
          <article key={line.productId} className="flex gap-4 rounded-[1.5rem] bg-foam p-4 shadow-card ring-1 ring-chocolate/10">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-blush">
              {line.product ? <ProductImage src={line.product.image} alt={line.product.name} sizes="96px" /> : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl leading-tight">{line.product?.name ?? "Unavailable treat"}</h2>
                  <p className="mt-1 text-sm text-cocoa">
                    {line.product && line.product.available ? formatGmd(line.product.price) : "Remove this to continue"}
                  </p>
                </div>
                <button type="button" onClick={() => removeItem(line.productId)} className="text-xs font-semibold text-petal">
                  Remove
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Quantity value={line.quantity} onChange={(value) => setQuantity(line.productId, value)} />
                <p className="font-semibold">{line.product ? formatGmd(line.product.price * line.quantity) : "—"}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <aside className="h-fit rounded-[1.7rem] bg-chocolate p-6 text-cream lg:sticky lg:top-24">
        <h2 className="font-display text-3xl">Summary</h2>
        <dl className="mt-5 space-y-2 text-sm text-blush">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatGmd(priced.subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{priced.delivery === 0 ? "Free" : `from ${formatGmd(settings.deliveryFee)}`}</dd>
          </div>
          {priced.discount > 0 ? (
            <div className="flex justify-between"><dt>Discount</dt><dd>-{formatGmd(priced.discount)}</dd></div>
          ) : null}
        </dl>
        <p className="mt-4 text-xs leading-5 text-blush/80">
          {settings.freeDeliveryThreshold > 0
            ? subtotal >= settings.freeDeliveryThreshold
              ? "Delivery is free on this order."
              : `Add ${formatGmd(settings.freeDeliveryThreshold - subtotal)} for free delivery.`
            : `Delivery is ${formatGmd(settings.deliveryFee)}, or collect from the shop for free.`}
        </p>
        {priced.couponError ? <p className="mt-3 text-xs text-rose">{priced.couponError}</p> : null}
        <div className="mt-5">
          <CouponBox />
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
          <span>Estimated total</span>
          <span className="font-display text-3xl">{formatGmd(priced.total)}</span>
        </div>
        <p className="mt-2 text-xs text-blush/70">The final total is confirmed at checkout, including collection if you prefer it.</p>
        {blocked ? (
          <p className="mt-4 text-sm text-rose">Remove sold-out treats before checkout.</p>
        ) : (
          <Link href="/checkout" className={`${buttonClass("secondary")} mt-5 w-full bg-cream`}>
            Proceed to checkout
          </Link>
        )}
        <Link href="/menu" className="mt-3 block text-center text-sm text-blush hover:text-white">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
