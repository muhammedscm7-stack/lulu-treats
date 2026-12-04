import type { Order, Product, PublicCoupon, ShopSettings } from "@/lib/types";

export function onOffer(product: Product) {
  return product.compareAtPrice != null && product.compareAtPrice > product.price;
}

export function rankBestSellers(products: Product[], orders: Order[], limit = 4) {
  const score = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "rejected") continue;
    for (const item of order.items) {
      score.set(item.productId, (score.get(item.productId) ?? 0) + item.quantity);
    }
  }

  return [...products]
    .filter((product) => product.available)
    .sort((a, b) => {
      const bySales = (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0);
      if (bySales !== 0) return bySales;
      if (a.bestSeller !== b.bestSeller) return a.bestSeller ? -1 : 1;
      return 0;
    })
    .slice(0, limit);
}

export function deliveryCharge(
  subtotal: number,
  fulfillment: "delivery" | "collection",
  settings: Pick<ShopSettings, "deliveryFee" | "freeDeliveryThreshold">,
) {
  if (fulfillment === "collection") return 0;
  if (settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold) return 0;
  return settings.deliveryFee;
}

export function quote(args: {
  subtotal: number;
  fulfillment: "delivery" | "collection";
  settings: Pick<ShopSettings, "deliveryFee" | "freeDeliveryThreshold">;
  coupon: PublicCoupon | null;
}) {
  const delivery = deliveryCharge(args.subtotal, args.fulfillment, args.settings);
  let discount = 0;
  let couponError: string | null = null;

  if (args.coupon) {
    if (args.subtotal < args.coupon.minOrder) {
      couponError = `${args.coupon.code} needs an order of at least D${new Intl.NumberFormat("en-GB").format(args.coupon.minOrder)}.`;
    } else if (args.coupon.type === "percent") {
      discount = Math.round(args.subtotal * (args.coupon.value / 100));
    } else {
      discount = Math.min(args.coupon.value, args.subtotal);
    }
  }

  const total = Math.max(0, args.subtotal - discount + delivery);
  return { subtotal: args.subtotal, delivery, discount, total, couponError };
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function uniqueSlug(name: string, existing: { id: string; slug: string }[], currentId?: string) {
  const base = slugify(name) || "treat";
  let slug = base;
  let count = 2;
  while (existing.some((item) => item.slug === slug && item.id !== currentId)) {
    slug = `${base}-${count}`;
    count += 1;
  }
  return slug;
}
