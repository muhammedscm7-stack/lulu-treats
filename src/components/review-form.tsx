"use client";

import { useState, useTransition } from "react";
import { submitReview } from "@/lib/actions/shop";
import { Button, Field, Notice, fieldClass } from "@/components/ui";

export function ReviewForm() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await submitReview({ name, rating, text });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setName("");
      setText("");
      setRating(5);
      setMessage(result.message ?? "Thank you.");
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-[1.6rem] bg-foam p-5 ring-1 ring-chocolate/10">
      <h3 className="font-display text-2xl">Leave a review</h3>
      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}
      <Field label="Your name">
        <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} required />
      </Field>
      <Field label="Rating">
        <select className={fieldClass} value={rating} onChange={(event) => setRating(Number(event.target.value))}>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>
          ))}
        </select>
      </Field>
      <Field label="Your review">
        <textarea className={`${fieldClass} min-h-28`} value={text} onChange={(event) => setText(event.target.value)} required />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Sending..." : "Send review"}</Button>
    </form>
  );
}
