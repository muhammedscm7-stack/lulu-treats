import { Star } from "lucide-react";
import { cx } from "@/lib/format";

export function Stars({ rating }: { rating: number }) {
  return (
    <p className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden
          className={cx("h-4 w-4", index < rating ? "fill-petal text-petal" : "text-chocolate/15")}
        />
      ))}
    </p>
  );
}
