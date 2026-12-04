import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { AccountPanel } from "@/components/account-panel";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await getSession();
  const orders = session ? await getDb().listOrdersForCustomer(session.id, session.email) : [];
  return (
    <Container className="py-12">
      <h1 className="font-display text-5xl">{session ? "Your account" : "Sign in"}</h1>
      <p className="mt-2 max-w-xl text-cocoa">
        {session ? "Update your details and look back at past orders." : "Create an account to keep your order history, or sign in."}
      </p>
      <div className="mt-8">
        <AccountPanel session={session} orders={orders} />
      </div>
    </Container>
  );
}
