"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { placeOrder } from "@/lib/actions/shop";
import { quote } from "@/lib/catalog";
import { formatGmd, fulfillmentLabel, paymentLabel } from "@/lib/format";
import type { Product, ShopSettings } from "@/lib/types";
import { checkoutSchema } from "@/lib/validators";
import { CouponBox } from "@/components/coupon-box";
import { useCart } from "@/components/providers";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function CheckoutForm({ products, settings }: { products: Product[]; settings: ShopSettings }) {
  const router = useRouter();
  const { items, ready, coupon, clear } = useCart();
  const [step, setStep] = useState<"details" | "review">("details");
  const [placed, setPlaced] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [fulfillment, setFulfillment] = useState<"delivery" | "collection">("delivery");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "collection" | "mobile_money">("cod");
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });

  if (!ready) return <div className="h-80 animate-pulse rounded-[1.7rem] bg-white" />;
  if (placed) {
    return <p className="rounded-3xl bg-blush px-5 py-4 text-sm font-medium">Your order is in. Opening the confirmation...</p>;
  }
  if (items.length === 0) {
    return (
      <Notice tone="success">
        Your cart is empty. Add a treat from the menu before checkout.
      </Notice>
    );
  }

  const lines = items.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId) ?? null,
  }));
  const blocked = lines.some((line) => !line.product || !line.product.available);
  const subtotal = lines.reduce((sum, line) => {
    if (!line.product?.available) return sum;
    return sum + line.product.price * line.quantity;
  }, 0);
  const priced = quote({ subtotal, fulfillment, settings, coupon });

  function chooseFulfillment(next: "delivery" | "collection") {
    setFulfillment(next);
    if (next === "delivery" && paymentMethod === "collection") setPaymentMethod("cod");
    if (next === "collection" && paymentMethod === "cod") setPaymentMethod("collection");
  }

  const payments: Array<"cod" | "collection" | "mobile_money"> =
    fulfillment === "delivery"
      ? ["cod", ...(settings.mobileMoneyEnabled ? (["mobile_money"] as const) : [])]
      : ["collection", ...(settings.mobileMoneyEnabled ? (["mobile_money"] as const) : [])];

  function continueToReview() {
    const parsed = checkoutSchema(settings.mobileMoneyEnabled).safeParse({
      ...form,
      fulfillment,
      paymentMethod,
      couponCode: coupon?.code ?? "",
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form.");
      return;
    }
    if (blocked) {
      setError("Remove sold-out treats from your cart before placing the order.");
      return;
    }
    if (priced.couponError) {
      setError(priced.couponError);
      return;
    }
    setError("");
    setStep("review");
  }

  function confirm() {
    setError("");
    startTransition(async () => {
      const result = await placeOrder({
        ...form,
        fulfillment,
        paymentMethod,
        couponCode: coupon?.code ?? "",
        items,
      });
      if (!result.ok || !result.data) {
        setError(result.ok ? "The order could not be placed." : result.error);
        return;
      }
      const orderNumber = result.data.orderNumber;
      setPlaced(true);
      clear();
      router.push(`/order/${orderNumber}?placed=1`);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-[1.7rem] bg-foam p-5 shadow-card ring-1 ring-chocolate/10 sm:p-7">
        {error ? <div className="mb-4"><Notice>{error}</Notice></div> : null}
        {step === "details" ? (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-3xl">Your details</h2>
              <p className="mt-1 text-sm text-cocoa">We use this to confirm the order and reach you if anything changes.</p>
            </div>
            <Field label="Full name">
              <input className={fieldClass} value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} autoComplete="name" required />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number">
                <input className={fieldClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} autoComplete="tel" inputMode="tel" required />
              </Field>
              <Field label="Email address" hint="Optional. Useful for a receipt.">
                <input className={fieldClass} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" />
              </Field>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">How would you like your order?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["delivery", "collection"] as const).map((option) => (
                  <label key={option} className={`cursor-pointer rounded-2xl border px-4 py-3 ${fulfillment === option ? "border-chocolate bg-blush/40" : "border-chocolate/10 bg-white"}`}>
                    <input type="radio" name="fulfillment" className="sr-only" checked={fulfillment === option} onChange={() => chooseFulfillment(option)} />
                    <span className="block font-semibold">{option === "delivery" ? "Delivery" : "Collection"}</span>
                    <span className="mt-1 block text-xs text-cocoa">
                      {option === "delivery" ? `To your door · ${priced.delivery === 0 ? "free" : formatGmd(settings.deliveryFee)}` : "Pick up from the shop · free"}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {fulfillment === "delivery" ? (
              <Field label="Delivery address">
                <textarea className={`${fieldClass} min-h-24`} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Street, area, landmark" />
              </Field>
            ) : (
              <p className="rounded-2xl bg-ivory px-4 py-3 text-sm text-cocoa">Collection from {settings.address}.</p>
            )}
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Payment</legend>
              <div className="grid gap-3">
                {payments.map((option) => (
                  <label key={option} className={`cursor-pointer rounded-2xl border px-4 py-3 ${paymentMethod === option ? "border-chocolate bg-blush/40" : "border-chocolate/10 bg-white"}`}>
                    <input type="radio" name="payment" className="sr-only" checked={paymentMethod === option} onChange={() => setPaymentMethod(option)} />
                    <span className="font-semibold">{paymentLabel(option)}</span>
                    {option === "mobile_money" ? (
                      <span className="mt-1 block text-xs text-cocoa">
                        Pay {settings.mobileMoneyProvider} on {settings.mobileMoneyNumber}. Include your order number as the reference.
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Order notes" hint="Flavours, names on a cake, or a delivery time.">
              <textarea className={`${fieldClass} min-h-24`} maxLength={400} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            </Field>
            <Button type="button" onClick={continueToReview}>Review order</Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-3xl">Confirm your order</h2>
              <p className="mt-1 text-sm text-cocoa">Check everything once. We start baking after you place it.</p>
            </div>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-cocoa">Name</dt><dd className="font-medium">{form.customerName}</dd></div>
              <div><dt className="text-cocoa">Phone</dt><dd className="font-medium">{form.phone}</dd></div>
              {form.email ? <div><dt className="text-cocoa">Email</dt><dd className="font-medium">{form.email}</dd></div> : null}
              <div><dt className="text-cocoa">Fulfilment</dt><dd className="font-medium">{fulfillmentLabel(fulfillment)}</dd></div>
              <div><dt className="text-cocoa">Address</dt><dd className="font-medium">{fulfillment === "collection" ? settings.address : form.address}</dd></div>
              <div><dt className="text-cocoa">Payment</dt><dd className="font-medium">{paymentLabel(paymentMethod)}</dd></div>
              {form.notes ? <div><dt className="text-cocoa">Notes</dt><dd className="font-medium">{form.notes}</dd></div> : null}
            </dl>
            <ul className="divide-y divide-chocolate/10 rounded-2xl bg-ivory px-4">
              {lines.map((line) => (
                <li key={line.productId} className="flex justify-between gap-3 py-3 text-sm">
                  <span>{line.quantity} × {line.product?.name}</span>
                  <span>{line.product ? formatGmd(line.product.price * line.quantity) : ""}</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={() => setStep("details")}>Back</Button>
              <Button type="button" onClick={confirm} disabled={pending}>{pending ? "Placing order..." : "Place order"}</Button>
            </div>
          </div>
        )}
      </div>
      <aside className="h-fit rounded-[1.7rem] bg-white p-6 shadow-card ring-1 ring-chocolate/10 lg:sticky lg:top-24">
        <h2 className="font-display text-3xl">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((line) => (
            <li key={line.productId} className="flex justify-between gap-3">
              <span>{line.quantity} × {line.product?.name ?? "Unavailable"}</span>
              <span>{line.product ? formatGmd(line.product.price * line.quantity) : ""}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-chocolate/10 pt-4 text-sm text-cocoa">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatGmd(priced.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{priced.delivery === 0 ? "Free" : formatGmd(priced.delivery)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>{priced.discount ? `-${formatGmd(priced.discount)}` : formatGmd(0)}</dd></div>
        </dl>
        {priced.couponError ? <p className="mt-3 text-xs text-petal">{priced.couponError}</p> : null}
        <div className="mt-4">
          <CouponBox />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-chocolate/10 pt-4">
          <span className="font-medium">Total</span>
          <span className="font-display text-4xl">{formatGmd(priced.total)}</span>
        </div>
      </aside>
    </div>
  );
}
