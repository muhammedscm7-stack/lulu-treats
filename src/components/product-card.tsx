"use client";

import Link from "next/link";
import { categoryLabel, discountPercent, formatGmd } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductImage } from "@/components/product-image";
import { useCart, useToast } from "@/components/providers";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, items } = useCart();
  const { success } = useToast();
  const inCart = items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const sale = discountPercent(product.price, product.compareAtPrice);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.7rem] bg-foam shadow-card ring-1 ring-chocolate/10">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-blush">
        <ProductImage src={product.image} alt={product.name} sizes="(max-width: 640px) 100vw, 25vw" />
        <span className="absolute inset-0 bg-gradient-to-t from-chocolate/25 to-transparent opacity-0 transition group-hover:opacity-100" />
        {sale > 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-petal px-2.5 py-1 text-xs font-semibold text-white">
            Save {sale}%
          </span>
        ) : null}
        {!product.available ? (
          <span className="absolute right-3 top-3 rounded-full bg-chocolate px-2.5 py-1 text-xs font-semibold text-cream">
            Sold out
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-petal">{categoryLabel(product.category)}</p>
        <h3 className="mt-1 font-display text-2xl leading-tight text-chocolate">
          <Link href={`/product/${product.slug}`} className="hover:text-petal">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-cocoa/85">{product.description}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <p className="flex flex-col">
            <span className="font-semibold text-chocolate">{formatGmd(product.price)}</span>
            {sale > 0 && product.compareAtPrice ? (
              <span className="text-xs text-cocoa/50 line-through">{formatGmd(product.compareAtPrice)}</span>
            ) : (
              <span className="text-xs text-cocoa/70">{product.available ? "Available today" : "Unavailable"}</span>
            )}
          </p>
          <button
            type="button"
            disabled={!product.available}
            onClick={() => {
              addItem(product.id);
              success(`${product.name} added to your cart`);
            }}
            className="rounded-full bg-chocolate px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-cocoa disabled:cursor-not-allowed disabled:bg-chocolate/30"
          >
            {product.available ? (inCart > 0 ? "Add another" : "Add to Cart") : "Sold out"}
          </button>
        </div>
      </div>
    </article>
  );
}
