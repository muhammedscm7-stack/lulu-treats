import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel, discountPercent, formatGmd } from "@/lib/format";
import { getProductBySlug, getProducts } from "@/lib/queries";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product?.name ?? "Treat", description: product?.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, products] = await Promise.all([getProductBySlug(slug), getProducts()]);
  if (!product) notFound();
  const sale = discountPercent(product.price, product.compareAtPrice);
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);

  return (
    <Container className="py-10">
      <p className="text-sm text-cocoa">
        <Link href="/menu" className="hover:text-petal">Menu</Link>
        <span> / {categoryLabel(product.category)}</span>
      </p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-blush">
          <ProductImage src={product.image} alt={product.name} priority sizes="(max-width: 1024px) 100vw, 50vw" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">{categoryLabel(product.category)}</p>
          <h1 className="mt-2 font-display text-5xl text-chocolate">{product.name}</h1>
          <p className="mt-4 max-w-lg text-lg leading-8 text-cocoa">{product.description}</p>
          <div className="mt-6 flex items-end gap-3">
            <p className="font-display text-4xl">{formatGmd(product.price)}</p>
            {sale > 0 && product.compareAtPrice ? (
              <p className="pb-1 text-cocoa/60 line-through">{formatGmd(product.compareAtPrice)}</p>
            ) : null}
          </div>
          <p className="mt-2 text-sm font-medium text-petal">{product.available ? "Available" : "Sold out"}</p>
          <div className="mt-6">
            <AddToCart product={product} />
          </div>
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-display text-3xl">More from this counter</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </Container>
  );
}
