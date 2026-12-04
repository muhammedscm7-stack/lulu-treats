"use client";

import { useState, useTransition } from "react";
import { previewCoupon } from "@/lib/actions/shop";
import { useCart, useToast } from "@/components/providers";
import { fieldClass } from "@/components/ui";

export function CouponBox() {
  const { coupon, setCoupon } = useCart();
  const { success, error: toastError } = useToast();
  const [code, setCode] = useState(coupon?.code ?? "");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function apply() {
    setMessage("");
    startTransition(async () => {
      const result = await previewCoupon(code);
      if (!result.ok) {
        setCoupon(null);
        setMessage(result.error);
        toastError(result.error);
        return;
      }
      setCoupon(result.data ?? null);
      if (result.data) {
        setCode(result.data.code);
        setMessage(`${result.data.code} is ready to use at checkout.`);
        success(`${result.data.code} applied`);
      } else {
        setMessage("Coupon removed.");
      }
    });
  }

  return (
    <div className="rounded-[1.4rem] bg-ivory/80 p-4">
      <p className="text-sm font-semibold text-chocolate">Discount coupon</p>
      <div className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="SWEET10"
          className={fieldClass}
          aria-label="Coupon code"
        />
        <button
          type="button"
          onClick={apply}
          disabled={pending}
          className="rounded-full bg-chocolate px-4 text-sm font-semibold text-cream disabled:opacity-50"
        >
          {pending ? "Checking" : "Apply"}
        </button>
      </div>
      {coupon ? (
        <button type="button" onClick={() => { setCoupon(null); setCode(""); setMessage(""); }} className="mt-2 text-xs font-medium text-petal">
          Remove {coupon.code}
        </button>
      ) : null}
      {message ? <p className="mt-2 text-xs text-cocoa">{message}</p> : null}
    </div>
  );
}
