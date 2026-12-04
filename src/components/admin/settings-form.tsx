"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/lib/actions/admin";
import type { ShopSettings } from "@/lib/types";
import { PasswordForm } from "@/components/password-form";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function SettingsForm({ settings }: { settings: ShopSettings }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <form
        className="space-y-4 rounded-[1.6rem] bg-white p-5 ring-1 ring-chocolate/10"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setError("");
          setMessage("");
          startTransition(async () => {
            const result = await saveSettings({
              phone: String(data.get("phone")),
              whatsapp: String(data.get("whatsapp")),
              email: String(data.get("email")),
              instagram: String(data.get("instagram")),
              facebook: String(data.get("facebook")),
              address: String(data.get("address")),
              hours: String(data.get("hours")),
              about: String(data.get("about")),
              deliveryFee: Number(data.get("deliveryFee")),
              freeDeliveryThreshold: Number(data.get("freeDeliveryThreshold")),
              mobileMoneyEnabled: data.get("mobileMoneyEnabled") === "on",
              mobileMoneyProvider: String(data.get("mobileMoneyProvider")),
              mobileMoneyNumber: String(data.get("mobileMoneyNumber")),
              announcement: String(data.get("announcement")),
            });
            if (!result.ok) {
              setError(result.error);
              return;
            }
            setMessage(result.message ?? "Saved.");
            router.refresh();
          });
        }}
      >
        <h2 className="font-display text-3xl">Shop details</h2>
        {error ? <Notice>{error}</Notice> : null}
        {message ? <Notice tone="success">{message}</Notice> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone"><input name="phone" defaultValue={settings.phone} className={fieldClass} required /></Field>
          <Field label="WhatsApp"><input name="whatsapp" defaultValue={settings.whatsapp} className={fieldClass} required /></Field>
          <Field label="Email"><input name="email" type="email" defaultValue={settings.email} className={fieldClass} required /></Field>
          <Field label="Instagram"><input name="instagram" defaultValue={settings.instagram} className={fieldClass} /></Field>
          <Field label="Facebook"><input name="facebook" defaultValue={settings.facebook} className={fieldClass} /></Field>
          <Field label="Address"><input name="address" defaultValue={settings.address} className={fieldClass} required /></Field>
        </div>
        <Field label="Opening hours"><textarea name="hours" defaultValue={settings.hours} className={`${fieldClass} min-h-24`} required /></Field>
        <Field label="About Lulu Treats"><textarea name="about" defaultValue={settings.about} className={`${fieldClass} min-h-40`} required /></Field>
        <Field label="Announcement bar"><input name="announcement" defaultValue={settings.announcement} className={fieldClass} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Delivery fee (GMD)"><input name="deliveryFee" type="number" min="0" defaultValue={settings.deliveryFee} className={fieldClass} required /></Field>
          <Field label="Free delivery from (GMD)" hint="Use 0 to turn this off.">
            <input name="freeDeliveryThreshold" type="number" min="0" defaultValue={settings.freeDeliveryThreshold} className={fieldClass} required />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="mobileMoneyEnabled" defaultChecked={settings.mobileMoneyEnabled} />
          Accept mobile money
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Provider"><input name="mobileMoneyProvider" defaultValue={settings.mobileMoneyProvider} className={fieldClass} /></Field>
          <Field label="Mobile money number"><input name="mobileMoneyNumber" defaultValue={settings.mobileMoneyNumber} className={fieldClass} /></Field>
        </div>
        <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save shop details"}</Button>
      </form>
      <PasswordForm />
    </div>
  );
}
