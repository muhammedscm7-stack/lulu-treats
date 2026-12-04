import { getProducts } from "@/lib/queries";
import { ProductManager } from "@/components/admin/product-manager";

export default async function AdminProductsPage() {
  const products = await getProducts();
  return (
    <div>
      <h1 className="font-display text-4xl">Treats</h1>
      <p className="mt-2 mb-6 text-sm text-cocoa">Add photos, change prices, and mark anything that has sold out.</p>
      <ProductManager products={products} />
    </div>
  );
}
