import "server-only";

export const DEV_ADMIN_EMAIL = "admin@lulutreats.gm";
export const DEV_ADMIN_PASSWORD = "LuluAdmin2026";

export function initialAdminPassword() {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim();
  return fromEnv || DEV_ADMIN_PASSWORD;
}
