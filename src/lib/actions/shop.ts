"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { quote } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { phonesMatch } from "@/lib/format";
import { toActionError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import type { ActionResult, Order, OrderItem, PublicCoupon } from "@/lib/types";
import {
  checkoutSchema,
  contactSchema,
  firstIssue,
  reviewSchema,
} from "@/lib/validators";

function orderNumber() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(5);
  let code = "";
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  const now = new Date();
  const stamp = `${String(now.getUTCFullYear()).slice(2)}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  return `LT-${stamp}-${code}`;
}

async function usableCoupon(code: string) {
  const trimmed = code.trim();
  if (!trimmed) return { coupon: null as PublicCoupon | null };
  const found = await getDb().findCoupon(trimmed);
  if (!found || !found.active) return { error: "That coupon code isn't valid." };
  if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
    return { error: "That coupon has expired." };
  }
  const coupon: PublicCoupon = {
    code: found.code,
    type: found.type,
    value: found.value,
    minOrder: found.minOrder,
  };
  return { coupon };
}

export async function previewCoupon(code: string): Promise<ActionResult<PublicCoupon | null>> {
  try {
    const result = await usableCoupon(code);
    if (result.error) return { ok: false, error: result.error };
    return { ok: true, data: result.coupon };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function placeOrder(input: {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  fulfillment: "delivery" | "collection";
  paymentMethod: "cod" | "collection" | "mobile_money";
  couponCode: string;
  items: { productId: string; quantity: number }[];
}): Promise<ActionResult<{ orderNumber: string }>> {
  try {
    const settings = await getDb().getSettings();
    const parsed = checkoutSchema(settings.mobileMoneyEnabled).safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

    const phoneKey = parsed.data.phone.replace(/\D/g, "");
    if (!rateLimit(`order:${phoneKey}`, 5, 10 * 60 * 1000)) {
      return { ok: false, error: "Please wait a few minutes before placing another order." };
    }

    const products = await getDb().listProducts();
    const items: OrderItem[] = [];
    for (const line of parsed.data.items) {
      const product = products.find((item) => item.id === line.productId);
      if (!product || !product.available) {
        return {
          ok: false,
          error: product
            ? `${product.name} is sold out. Remove it from your cart to continue.`
            : "A treat in your cart is no longer on the menu.",
        };
      }
      items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: line.quantity,
        image: product.image,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const couponResult = await usableCoupon(parsed.data.couponCode);
    if (couponResult.error) return { ok: false, error: couponResult.error };
    const priced = quote({
      subtotal,
      fulfillment: parsed.data.fulfillment,
      settings,
      coupon: couponResult.coupon ?? null,
    });
    if (priced.couponError) return { ok: false, error: priced.couponError };

    const session = await getSession();
    const now = new Date().toISOString();
    const order: Order = {
      id: crypto.randomUUID(),
      orderNumber: orderNumber(),
      userId: session?.id ?? null,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      email: parsed.data.email.trim().toLowerCase(),
      address: parsed.data.fulfillment === "collection" ? parsed.data.address.trim() || "Collection from the shop" : parsed.data.address.trim(),
      notes: parsed.data.notes,
      fulfillment: parsed.data.fulfillment,
      paymentMethod: parsed.data.paymentMethod,
      items,
      subtotal: priced.subtotal,
      deliveryFee: priced.delivery,
      discount: priced.discount,
      couponCode: priced.discount > 0 ? couponResult.coupon?.code ?? null : null,
      total: priced.total,
      status: "received",
      createdAt: now,
      updatedAt: now,
    };

    await getDb().createOrder(order);
    console.info(`LULU TREATS order placed ${order.orderNumber} total ${order.total}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/account");
    return { ok: true, data: { orderNumber: order.orderNumber } };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function trackOrder(input: { orderNumber: string; phone: string }): Promise<ActionResult<Order>> {
  try {
    const orderNumber = input.orderNumber.trim().toUpperCase();
    if (!orderNumber || input.phone.trim().length < 7) {
      return { ok: false, error: "Enter your order number and phone number." };
    }
    const order = await getDb().getOrderByNumber(orderNumber);
    if (!order || !phonesMatch(order.phone, input.phone)) {
      return { ok: false, error: "We couldn't find an order with those details." };
    }
    return { ok: true, data: order };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function submitReview(input: { name: string; rating: number; text: string }): Promise<ActionResult> {
  try {
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    if (!rateLimit(`review:${parsed.data.name}`, 4, 60 * 60 * 1000)) {
      return { ok: false, error: "Thanks — please wait a while before sending another review." };
    }
    await getDb().createReview({ ...parsed.data, approved: false });
    revalidatePath("/admin/reviews");
    return { ok: true, message: "Thank you. Your review will appear once it is published." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function submitMessage(input: {
  name: string;
  phone: string;
  email: string;
  body: string;
}): Promise<ActionResult> {
  try {
    const parsed = contactSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    if (!rateLimit(`message:${parsed.data.phone}`, 4, 30 * 60 * 1000)) {
      return { ok: false, error: "Please wait a few minutes before sending another message." };
    }
    await getDb().createMessage(parsed.data);
    revalidatePath("/admin");
    return { ok: true, message: "Message received. We'll be in touch shortly." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}
