"use server";

import { revalidatePath } from "next/cache";
import { uniqueSlug } from "@/lib/catalog";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ShopError, toActionError } from "@/lib/errors";
import { storeImage } from "@/lib/upload";
import type { ActionResult, CategoryId, OrderStatus } from "@/lib/types";
import { couponSchema, firstIssue, settingsSchema } from "@/lib/validators";
import { z } from "zod";

const statuses = ["received", "preparing", "ready", "out_for_delivery", "delivered", "rejected"] as const;
const categories = ["pastries", "plates", "cakes", "cupcakes", "cookies", "other"] as const;

function refreshCatalogue() {
  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

const productFields = z.object({
  name: z.string().trim().min(2, "Add the treat name.").max(80),
  description: z.string().trim().min(10, "Add a short description.").max(500),
  price: z.number().int().positive("Enter a price in dalasi."),
  compareAtPrice: z.number().int().positive().nullable(),
  category: z.enum(categories),
  available: z.boolean(),
  featured: z.boolean(),
  bestSeller: z.boolean(),
});

export async function saveProduct(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const compareRaw = String(formData.get("compareAtPrice") ?? "").trim();
    const parsed = productFields.safeParse({
      name: formData.get("name"),
      description: formData.get("description"),
      price: Number(formData.get("price")),
      compareAtPrice: compareRaw ? Number(compareRaw) : null,
      category: formData.get("category"),
      available: formData.get("available") === "yes",
      featured: formData.get("featured") === "on",
      bestSeller: formData.get("bestSeller") === "on",
    });
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    if (parsed.data.compareAtPrice != null && parsed.data.compareAtPrice <= parsed.data.price) {
      return { ok: false, error: "The original price needs to be higher than the offer price." };
    }

    const db = getDb();
    const products = await db.listProducts();
    const id = String(formData.get("id") ?? "");
    const existing = id ? products.find((product) => product.id === id) : undefined;
    if (id && !existing) throw new ShopError("This treat could not be found.");

    let image = existing?.image ?? "";
    const file = formData.get("image");
    if (file instanceof File && file.size > 0) image = await storeImage(file);
    if (!image) return { ok: false, error: "Add a photo of this treat." };

    const input = {
      ...parsed.data,
      category: parsed.data.category as CategoryId,
      image,
      slug: existing?.slug ?? uniqueSlug(parsed.data.name, products),
    };

    if (existing) await db.updateProduct(existing.id, input);
    else await db.createProduct(input);

    refreshCatalogue();
    if (existing) revalidatePath(`/product/${existing.slug}`);
    return { ok: true, message: existing ? "Treat updated." : "Treat added to the menu." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const product = await getDb().getProduct(id);
    await getDb().deleteProduct(id);
    refreshCatalogue();
    if (product) revalidatePath(`/product/${product.slug}`);
    return { ok: true, message: "Treat removed from the menu." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!statuses.includes(status)) return { ok: false, error: "Choose a valid order status." };
    await getDb().updateOrderStatus(id, status);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    return { ok: true, message: "Order updated." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function saveCoupon(input: {
  id?: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  active: boolean;
  expiresAt: string | null;
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = couponSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    if (parsed.data.type === "percent" && parsed.data.value > 90) {
      return { ok: false, error: "Percentage discounts are capped at 90%." };
    }
    const value = Math.round(parsed.data.value);
    const expiresAt = parsed.data.expiresAt
      ? /^\d{4}-\d{2}-\d{2}$/.test(parsed.data.expiresAt)
        ? `${parsed.data.expiresAt}T23:59:59.000Z`
        : parsed.data.expiresAt
      : null;
    const payload = {
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
      value,
      minOrder: Math.round(parsed.data.minOrder),
      expiresAt,
    };
    const db = getDb();
    if (input.id) await db.updateCoupon(input.id, payload);
    else await db.createCoupon(payload);
    revalidatePath("/admin/coupons");
    return { ok: true, message: input.id ? "Coupon updated." : "Coupon created." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function deleteCoupon(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await getDb().deleteCoupon(id);
    revalidatePath("/admin/coupons");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function saveSettings(input: {
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  address: string;
  hours: string;
  about: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  mobileMoneyEnabled: boolean;
  mobileMoneyProvider: string;
  mobileMoneyNumber: string;
  announcement: string;
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    if (parsed.data.mobileMoneyEnabled && parsed.data.mobileMoneyNumber.trim().length < 7) {
      return { ok: false, error: "Add the mobile money number customers should pay." };
    }
    const db = getDb();
    const current = await db.getSettings();
    await db.updateSettings({
      ...parsed.data,
      deliveryFee: Math.round(parsed.data.deliveryFee),
      freeDeliveryThreshold: Math.round(parsed.data.freeDeliveryThreshold),
      ownerPasswordIsDefault: current.ownerPasswordIsDefault,
    });
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    return { ok: true, message: "Shop details saved." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function moderateReview(id: string, approved: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    await getDb().setReviewApproval(id, approved);
    revalidatePath("/");
    revalidatePath("/admin/reviews");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function removeReview(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await getDb().deleteReview(id);
    revalidatePath("/");
    revalidatePath("/admin/reviews");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function markMessageRead(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await getDb().markMessageRead(id);
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function removeMessage(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await getDb().deleteMessage(id);
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}
