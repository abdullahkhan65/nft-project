import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "verdict_admin";

const secret = () => process.env.ADMIN_PASSWORD ?? "";

export const adminConfigured = () => secret().length >= 8;

/** Cookie value: HMAC of a fixed message keyed by the password. Changing the password logs everyone out. */
export function adminToken(): string {
  return createHmac("sha256", secret()).update("verdict-admin:v1").digest("hex");
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function checkPassword(input: string): boolean {
  return adminConfigured() && safeEqual(input, secret());
}

export function checkToken(token: string | undefined): boolean {
  return !!token && adminConfigured() && safeEqual(token, adminToken());
}
