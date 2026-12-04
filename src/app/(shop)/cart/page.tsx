import type { Metadata } from "next";
import { getProducts, getSettings } from "@/lib/queries";
import { CartView } from "@/components/cart-view";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Your cart</h1>
      <p className="mt-2 text-cocoa">Adjust quantities, then continue shopping or go to checkout.</p>
      <div className="mt-8">
        <CartView products={products} settings={settings} />
      </div>
    </Container>
  );
}
