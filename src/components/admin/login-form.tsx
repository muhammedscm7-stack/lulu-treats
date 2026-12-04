"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "@/lib/actions/auth";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError("");
        startTransition(async () => {
          const result = await signIn({ email: String(data.get("email")), password: String(data.get("password")) });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          if (result.data?.role !== "admin") {
            await signOut();
            setError("This page is for the shop owner. Customers can sign in from Account.");
            return;
          }
          router.push("/admin");
          router.refresh();
        });
      }}
    >
      {error ? <Notice>{error}</Notice> : null}
      <Field label="Email"><input name="email" type="email" autoComplete="username" className={fieldClass} required /></Field>
      <Field label="Password"><input name="password" type="password" autoComplete="current-password" className={fieldClass} required /></Field>
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Signing in..." : "Sign in"}</Button>
    </form>
  );
}
