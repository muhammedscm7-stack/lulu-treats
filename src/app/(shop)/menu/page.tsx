import type { Metadata } from "next";
import { rankBestSellers } from "@/lib/catalog";
import { getOrders, getProducts } from "@/lib/queries";
import { MenuBrowser } from "@/components/menu-browser";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Menu" };

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [products, orders] = await Promise.all([getProducts(), getOrders()]);
  const bestSellers = rankBestSellers(products, orders, 4);

  return (
    <Container className="py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-petal">The menu</p>
      <h1 className="mt-2 max-w-2xl font-display text-5xl leading-tight text-chocolate">Cakes, cupcakes, cookies and a few extra treats.</h1>
      <p className="mt-3 max-w-xl text-cocoa">Prices are in Gambian dalasi. Add anything you like — we confirm the order before it leaves the kitchen.</p>
      <div className="mt-8">
        <MenuBrowser
          products={products}
          bestSellers={bestSellers}
          initialCategory={params.category || "all"}
          initialQuery={params.q || ""}
        />
      </div>
    </Container>
  );
}
