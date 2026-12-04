"use client";

import { useState, useTransition } from "react";
import { submitMessage } from "@/lib/actions/shop";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", body: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await submitMessage(form);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setForm({ name: "", phone: "", email: "", body: "" });
      setMessage(result.message ?? "Message received.");
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}
      <Field label="Name">
        <input className={fieldClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
      </Field>
      <Field label="Phone">
        <input className={fieldClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
      </Field>
      <Field label="Email" hint="Optional">
        <input className={fieldClass} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
      </Field>
      <Field label="Message">
        <textarea className={`${fieldClass} min-h-32`} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} required />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Sending..." : "Send message"}</Button>
    </form>
  );
}
