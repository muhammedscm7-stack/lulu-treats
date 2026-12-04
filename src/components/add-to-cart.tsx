"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { Quantity } from "@/components/quantity";
import { useCart, useToast } from "@/components/providers";
import { Button } from "@/components/ui";

export function AddToCart({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { success } = useToast();
  const [quantity, setQuantity] = useState(1);

  if (!product.available) {
    return <p className="rounded-2xl bg-ivory px-4 py-3 text-sm font-medium text-cocoa">Sold out today. Check back tomorrow, or send us a message.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Quantity value={quantity} onChange={(value) => setQuantity(Math.max(1, value))} />
      <Button
        type="button"
        onClick={() => {
          addItem(product.id, quantity);
          success(`${quantity} × ${product.name} added to your cart`);
        }}
      >
        Add to Cart
      </Button>
    </div>
  );
}
