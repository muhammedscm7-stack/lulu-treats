import { getAllReviews } from "@/lib/queries";
import { ReviewManager } from "@/components/admin/review-manager";

export default async function ReviewsPage() {
  const reviews = await getAllReviews();
  return (
    <div>
      <h1 className="font-display text-4xl">Reviews</h1>
      <p className="mt-2 mb-6 max-w-xl text-sm text-cocoa">Starter reviews are already published so the homepage is not empty. Delete them when real customers begin writing. New reviews wait here until you publish them.</p>
      <ReviewManager reviews={reviews} />
    </div>
  );
}
