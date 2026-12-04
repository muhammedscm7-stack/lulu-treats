"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { onOffer } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { fieldClass } from "@/components/ui";
import { CATEGORIES, type Product } from "@/lib/types";

export function MenuBrowser({
  products,
  bestSellers,
  initialCategory = "all",
  initialQuery = "",
}: {
  products: Product[];
  bestSellers: Product[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("featured");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle);
      const matchesCategory =
        category === "all" ||
        (category === "offers" ? onOffer(product) : product.category === category);
      return matchesQuery && matchesCategory;
    });
    return filtered.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return 0;
    });
  }, [products, query, category, sort]);

  const showBest = category === "all" && query.trim() === "";

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-[1.7rem] bg-foam p-4 shadow-card ring-1 ring-chocolate/10 sm:p-5">
        <label className="relative block">
          <span className="sr-only">Search desserts</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa/50" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search cakes, cookies, shakes..."
            className={`${fieldClass} pl-11`}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All treats" },
            ...CATEGORIES.map((item) => ({ id: item.id, label: item.label })),
            { id: "offers", label: "Special offers" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                category === item.id ? "bg-chocolate text-cream" : "bg-ivory text-chocolate hover:bg-blush"
              }`}
              aria-pressed={category === item.id}
            >
              {item.label}
            </button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-sm text-cocoa">
            <span className="sr-only">Sort menu</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-full border border-chocolate/15 bg-white px-3 py-2">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      {showBest ? (
        <section className="mt-12">
          <h2 className="font-display text-3xl text-chocolate">Best sellers</h2>
          <p className="mt-2 text-cocoa">The treats our regulars come back for.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl text-chocolate">
            {category === "offers" ? "Special offers" : category === "all" ? "The menu" : CATEGORIES.find((item) => item.id === category)?.label}
          </h2>
          <p className="text-sm text-cocoa">{visible.length} treats</p>
        </div>
        {visible.length === 0 ? (
          <p className="mt-8 rounded-[1.5rem] bg-white px-6 py-10 text-center text-cocoa">
            Nothing matches that search. Try another name, or browse all treats.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
