"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct, saveProduct } from "@/lib/actions/admin";
import { categoryLabel, formatGmd } from "@/lib/format";
import { CATEGORIES, type Product } from "@/lib/types";
import { ProductImage } from "@/components/product-image";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function ProductManager({ products }: { products: Product[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const current = editing && editing !== "new" ? editing : null;
  const visible = products.filter((product) => product.name.toLowerCase().includes(query.trim().toLowerCase()));

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await saveProduct(data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage(result.message ?? "Saved.");
      setEditing(null);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search treats" className={`${fieldClass} max-w-xs`} />
          <Button type="button" onClick={() => { setEditing("new"); setError(""); setMessage(""); }}>Add treat</Button>
        </div>
        <div className="space-y-3">
          {visible.map((product) => (
            <article key={product.id} className="flex gap-3 rounded-3xl bg-white p-3 ring-1 ring-chocolate/10">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-blush">
                <ProductImage src={product.image} alt="" sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-xs text-cocoa">{categoryLabel(product.category)} · {formatGmd(product.price)} · {product.available ? "Available" : "Sold out"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="text-xs font-semibold text-chocolate" onClick={() => { setEditing(product); setError(""); }}>Edit</button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-petal"
                      onClick={() => {
                        if (!confirm(`Remove ${product.name} from the menu?`)) return;
                        startTransition(async () => {
                          const result = await deleteProduct(product.id);
                          if (!result.ok) setError(result.error);
                          else router.refresh();
                        });
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      {editing ? (
        <form key={current?.id ?? "new"} onSubmit={onSubmit} className="h-fit space-y-4 rounded-[1.6rem] bg-white p-5 ring-1 ring-chocolate/10">
          <h2 className="font-display text-3xl">{current ? "Edit treat" : "New treat"}</h2>
          {error ? <Notice>{error}</Notice> : null}
          {message ? <Notice tone="success">{message}</Notice> : null}
          <input type="hidden" name="id" value={current?.id ?? ""} />
          <Field label="Name"><input name="name" defaultValue={current?.name ?? ""} className={fieldClass} required /></Field>
          <Field label="Description"><textarea name="description" defaultValue={current?.description ?? ""} className={`${fieldClass} min-h-24`} required /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price (GMD)"><input name="price" type="number" min="1" step="1" defaultValue={current?.price ?? ""} className={fieldClass} required /></Field>
            <Field label="Original price" hint="Only if this treat is on offer.">
              <input name="compareAtPrice" type="number" min="1" step="1" defaultValue={current?.compareAtPrice ?? ""} className={fieldClass} />
            </Field>
          </div>
          <Field label="Category">
            <select name="category" defaultValue={current?.category ?? "pastries"} className={fieldClass}>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>{category.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Availability">
            <select name="available" defaultValue={current?.available === false ? "no" : "yes"} className={fieldClass}>
              <option value="yes">Available</option>
              <option value="no">Sold out</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={current?.featured} /> Featured on the homepage</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bestSeller" defaultChecked={current?.bestSeller} /> Mark as a best seller</label>
          <Field label="Photo" hint={current ? "Leave empty to keep the current photo." : "JPEG, PNG or WebP, under 4MB."}>
            <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="text-sm" />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save treat"}</Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
