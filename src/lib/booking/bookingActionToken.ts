import { SignJWT, jwtVerify } from "jose";
import type { SessionPayload } from "@/lib/auth/jwt";

const AUDIENCE = "booking_receipt";
const ISSUER = "mariesthetics.ca";
export const BOOKING_ACTION_TOKEN_TTL = "14d";

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "";
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET is not configured");
    }
    return new TextEncoder().encode("dev-insecure-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function signBookingActionToken(bookingId: string): Promise<string> {
  return new SignJWT({ bid: bookingId })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setAudience(AUDIENCE)
    .setIssuer(ISSUER)
    .setSubject(bookingId)
    .setIssuedAt()
    .setExpirationTime(BOOKING_ACTION_TOKEN_TTL)
    .sign(secretKey());
}

/** Returns the booking id for a valid receipt/action token, or null. */
export async function verifyBookingActionToken(token: unknown): Promise<string | null> {
  if (typeof token !== "string" || token.length < 20 || token.length > 2048) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
      audience: AUDIENCE,
      issuer: ISSUER,
    });
    const bid = payload.bid;
    if (typeof bid !== "string" || bid !== payload.sub || !/^[a-f0-9]{24}$/i.test(bid)) return null;
    return bid;
  } catch {
    return null;
  }
}

export function isBookingOwnerOrManager(
  booking: { clientId?: unknown; guest?: { email?: string | null } | null } | null | undefined,
  session: SessionPayload | null,
): boolean {
  if (!booking || !session) return false;
  if (session.role === "manager") return true;
  if (session.role !== "client") return false;
  const sessionEmail = session.email.toLowerCase().trim();
  const matchesClientId = Boolean(booking.clientId) && String(booking.clientId) === session.sub;
  const matchesGuestEmail =
    Boolean(booking.guest?.email) && booking.guest!.email!.toLowerCase().trim() === sessionEmail;
  return matchesClientId || matchesGuestEmail;
}
