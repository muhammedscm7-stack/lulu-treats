import { getCoupons } from "@/lib/queries";
import { CouponManager } from "@/components/admin/coupon-manager";

export default async function CouponsPage() {
  const coupons = await getCoupons();
  return (
    <div>
      <h1 className="font-display text-4xl">Coupons</h1>
      <p className="mt-2 mb-6 max-w-xl text-sm text-cocoa">SWEET10, LULU50 and WELCOME15 are ready to use. Pause or replace them whenever you like.</p>
      <CouponManager coupons={coupons} />
    </div>
  );
}
