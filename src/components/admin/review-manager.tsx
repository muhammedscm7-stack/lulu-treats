"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { moderateReview, removeReview } from "@/lib/actions/admin";
import { formatWhen } from "@/lib/format";
import type { Review } from "@/lib/types";
import { Stars } from "@/components/stars";

export function ReviewManager({ reviews }: { reviews: Review[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean }>) {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {reviews.length === 0 ? <p className="text-cocoa">No reviews yet.</p> : null}
      {reviews.map((review) => (
        <article key={review.id} className="rounded-3xl bg-white p-5 ring-1 ring-chocolate/10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Stars rating={review.rating} />
              <h3 className="mt-2 font-semibold">{review.name}</h3>
              <p className="text-xs text-cocoa">{formatWhen(review.createdAt)} · {review.approved ? "Published" : "Waiting"}</p>
            </div>
            <div className="flex gap-3 text-xs font-semibold">
              <button type="button" disabled={pending} onClick={() => run(() => moderateReview(review.id, !review.approved))}>
                {review.approved ? "Hide" : "Publish"}
              </button>
              <button type="button" disabled={pending} className="text-petal" onClick={() => run(() => removeReview(review.id))}>
                Delete
              </button>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-cocoa">{review.text}</p>
        </article>
      ))}
    </div>
  );
}
