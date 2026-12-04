"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { registerCustomer, signIn, signOut, updateProfile } from "@/lib/actions/auth";
import { formatGmd, formatWhen, statusLabel } from "@/lib/format";
import type { Order, SessionUser } from "@/lib/types";
import { PasswordForm } from "@/components/password-form";
import { Button, Field, Notice, fieldClass } from "@/components/ui";
import Link from "next/link";

export function AccountPanel({ session, orders }: { session: SessionUser | null; orders: Order[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; error?: string; message?: string }>) {
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.error ?? "Please try again.");
        return;
      }
      if (result.message) setMessage(result.message);
      router.refresh();
    });
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-lg rounded-[1.7rem] bg-foam p-6 shadow-card ring-1 ring-chocolate/10">
        <div className="mb-5 flex gap-2">
          <button type="button" onClick={() => setMode("login")} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === "login" ? "bg-chocolate text-cream" : "bg-ivory"}`}>Sign in</button>
          <button type="button" onClick={() => setMode("register")} className={`rounded-full px-4 py-2 text-sm font-semibold ${mode === "register" ? "bg-chocolate text-cream" : "bg-ivory"}`}>Create account</button>
        </div>
        {error ? <div className="mb-4"><Notice>{error}</Notice></div> : null}
        {mode === "login" ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              run(() => signIn({ email: String(data.get("email")), password: String(data.get("password")) }));
            }}
          >
            <Field label="Email"><input name="email" type="email" className={fieldClass} required /></Field>
            <Field label="Password"><input name="password" type="password" className={fieldClass} required /></Field>
            <Button type="submit" disabled={pending}>{pending ? "Signing in..." : "Sign in"}</Button>
          </form>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              run(() =>
                registerCustomer({
                  name: String(data.get("name")),
                  email: String(data.get("email")),
                  phone: String(data.get("phone")),
                  password: String(data.get("password")),
                }),
              );
            }}
          >
            <Field label="Full name"><input name="name" className={fieldClass} required /></Field>
            <Field label="Email"><input name="email" type="email" className={fieldClass} required /></Field>
            <Field label="Phone"><input name="phone" className={fieldClass} required /></Field>
            <Field label="Password" hint="At least 8 characters."><input name="password" type="password" className={fieldClass} required /></Field>
            <Button type="submit" disabled={pending}>{pending ? "Creating account..." : "Create account"}</Button>
          </form>
        )}
        <p className="mt-5 text-sm text-cocoa">You can also order as a guest. An account keeps your order history.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-5">
        <section className="rounded-[1.6rem] bg-foam p-5 ring-1 ring-chocolate/10">
          <h2 className="font-display text-3xl">Hello, {session.name.split(" ")[0]}</h2>
          <p className="mt-1 text-sm text-cocoa">{session.email}</p>
          {message ? <div className="mt-4"><Notice tone="success">{message}</Notice></div> : null}
          {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              run(() => updateProfile({ name: String(data.get("name")), phone: String(data.get("phone")) }));
            }}
          >
            <Field label="Name"><input name="name" defaultValue={session.name} className={fieldClass} /></Field>
            <Field label="Phone"><input name="phone" defaultValue={session.phone} className={fieldClass} /></Field>
            <Button type="submit" disabled={pending}>Save details</Button>
          </form>
          <button
            type="button"
            className="mt-4 text-sm font-semibold text-petal"
            onClick={() => run(async () => signOut())}
          >
            Sign out
          </button>
        </section>
        <PasswordForm />
      </div>
      <section>
        <h2 className="font-display text-3xl">Order history</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-cocoa">You have not placed an order with this account yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.map((order) => (
              <Link key={order.id} href={`/order/${order.orderNumber}`} className="block rounded-[1.4rem] bg-white p-4 ring-1 ring-chocolate/10 hover:bg-blush/30">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-cocoa">{formatWhen(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatGmd(order.total)}</p>
                    <p className="text-xs text-petal">{statusLabel(order.status, order.fulfillment)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
