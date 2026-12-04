"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { clearSession, getSession, setSession, toSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ShopError, toActionError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import type { ActionResult } from "@/lib/types";
import { firstIssue, loginSchema, passwordSchema, profileSchema, registerSchema } from "@/lib/validators";

export async function registerCustomer(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<ActionResult> {
  try {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    if (!rateLimit(`register:${parsed.data.email.toLowerCase()}`, 5, 60 * 60 * 1000)) {
      return { ok: false, error: "Please wait a while before creating another account." };
    }

    const db = getDb();
    const existing = await db.findUserByEmail(parsed.data.email);
    if (existing) return { ok: false, error: "An account with that email already exists." };

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await db.createUser({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      passwordHash,
      role: "customer",
    });
    await setSession(toSession(user));
    revalidatePath("/account");
    return { ok: true, message: "Welcome to Lulu Treats." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function signIn(input: { email: string; password: string }): Promise<ActionResult<{ role: "customer" | "admin" }>> {
  try {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const email = parsed.data.email.toLowerCase();
    if (!rateLimit(`login:${email}`, 8, 10 * 60 * 1000)) {
      return { ok: false, error: "Too many attempts. Please wait a few minutes." };
    }

    const user = await getDb().findUserByEmail(email);
    if (!user) {
      await bcrypt.hash(parsed.data.password, 10);
      return { ok: false, error: "Those details don't match our records." };
    }
    const matches = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!matches) return { ok: false, error: "Those details don't match our records." };

    await setSession(toSession(user));
    revalidatePath("/", "layout");
    return { ok: true, data: { role: user.role } };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function signOut(): Promise<ActionResult> {
  try {
    await clearSession();
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function updateProfile(input: { name: string; phone: string }): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session) throw new ShopError("Please sign in to continue.");
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const user = await getDb().updateUser(session.id, parsed.data);
    await setSession(toSession(user));
    revalidatePath("/account");
    return { ok: true, message: "Your details were saved." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session) throw new ShopError("Please sign in to continue.");
    const parsed = passwordSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

    const db = getDb();
    const user = await db.findUserById(session.id);
    if (!user) throw new ShopError("This account could not be found.");
    const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!matches) return { ok: false, error: "The current password is not correct." };

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await db.updateUser(user.id, { passwordHash });
    if (user.role === "admin") {
      const settings = await db.getSettings();
      await db.updateSettings({ ...settings, ownerPasswordIsDefault: false });
    }
    return { ok: true, message: "Your password was updated." };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}
