"use client";

import { useState, useTransition } from "react";
import { changePassword } from "@/lib/actions/auth";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function PasswordForm() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4 rounded-[1.6rem] bg-foam p-5 ring-1 ring-chocolate/10"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        setError("");
        setMessage("");
        startTransition(async () => {
          const result = await changePassword({
            currentPassword: String(data.get("currentPassword")),
            newPassword: String(data.get("newPassword")),
          });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          form.reset();
          setMessage(result.message ?? "Password updated.");
        });
      }}
    >
      <h3 className="font-display text-2xl">Change password</h3>
      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}
      <Field label="Current password"><input name="currentPassword" type="password" className={fieldClass} required /></Field>
      <Field label="New password"><input name="newPassword" type="password" minLength={8} className={fieldClass} required /></Field>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Update password"}</Button>
    </form>
  );
}
