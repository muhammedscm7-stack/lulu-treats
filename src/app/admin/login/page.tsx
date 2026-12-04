import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DEV_ADMIN_EMAIL, DEV_ADMIN_PASSWORD } from "@/lib/dev-credentials";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Owner login" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.role === "admin") redirect("/admin");

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[1.8rem] bg-foam p-6 shadow-card ring-1 ring-chocolate/10 sm:p-8">
        <Logo />
        <h1 className="mt-6 font-display text-4xl">Owner login</h1>
        <p className="mt-2 text-sm text-cocoa">For the Lulu Treats kitchen. Customers can sign in from the shop account page.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
        {process.env.NODE_ENV === "development" ? (
          <p className="mt-5 rounded-2xl bg-ivory px-4 py-3 text-xs leading-5 text-cocoa">
            Development login: {DEV_ADMIN_EMAIL} / {DEV_ADMIN_PASSWORD}. Change this password in Shop details before you share the site.
          </p>
        ) : null}
      </div>
    </main>
  );
}
