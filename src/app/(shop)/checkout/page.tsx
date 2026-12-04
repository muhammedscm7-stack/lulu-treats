import type { Metadata } from "next";
import { getProducts, getSettings } from "@/lib/queries";
import { CheckoutForm } from "@/components/checkout-form";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">Checkout</h1>
      <p className="mt-2 max-w-xl text-cocoa">Tell us where the treats should go. You will see the full order before it is confirmed.</p>
      <div className="mt-8">
        <CheckoutForm products={products} settings={settings} />
      </div>
    </Container>
  );
}
