import "server-only";

import { createHash, randomBytes } from "crypto";
import fs from "fs/promises";
import path from "path";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ShopError } from "@/lib/errors";
import type { SessionUser, UserRole } from "@/lib/types";

const COOKIE_NAME = "lulu_session";
const secretPath = path.join(process.cwd(), "data", ".secret");

let cachedSecret: string | null = null;

async function authSecret() {
  if (cachedSecret) return cachedSecret;
  if (process.env.AUTH_SECRET) {
    cachedSecret = process.env.AUTH_SECRET;
    return cachedSecret;
  }
  await fs.mkdir(path.dirname(secretPath), { recursive: true });
  try {
    cachedSecret = (await fs.readFile(secretPath, "utf8")).trim();
  } catch {
    cachedSecret = randomBytes(32).toString("hex");
    await fs.writeFile(secretPath, cachedSecret, { encoding: "utf8" });
  }
  return cachedSecret;
}

function keyFrom(secret: string) {
  return createHash("sha256").update(secret).digest();
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function setSession(user: SessionUser) {
  const secret = await authSecret();
  const token = await new SignJWT({
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(keyFrom(secret));

  const jar = await cookies();
  jar.set(COOKIE_NAME, token, cookieOptions(60 * 60 * 24 * 14));
}

export async function clearSession() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", cookieOptions(0));
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const secret = await authSecret();
    const { payload } = await jwtVerify(token, keyFrom(secret));
    const role = payload.role;
    if (role !== "admin" && role !== "customer") return null;
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.name !== "string") return null;
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      phone: typeof payload.phone === "string" ? payload.phone : "",
      role: role as UserRole,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new ShopError("Please sign in as the shop owner.");
  }
  return session;
}

export async function requireCustomer() {
  const session = await getSession();
  if (!session) throw new ShopError("Please sign in to continue.");
  return session;
}

export function toSession(user: {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
}): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
  };
}
