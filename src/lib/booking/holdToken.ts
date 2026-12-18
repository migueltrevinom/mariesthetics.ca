import { SignJWT, jwtVerify } from "jose";

const AUDIENCE = "booking_hold";
const ISSUER = "mariesthetics.ca";
export const BOOKING_HOLD_TOKEN_TTL = "2h";

/**
 * Secret for booking-hold JWTs. Uses a dedicated audience so tokens cannot be
 * confused with login session tokens or studio charge tokens.
 */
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

export async function signBookingHoldToken(bookingId: string): Promise<string> {
  return new SignJWT({ bid: bookingId })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setAudience(AUDIENCE)
    .setIssuer(ISSUER)
    .setSubject(bookingId)
    .setIssuedAt()
    .setExpirationTime(BOOKING_HOLD_TOKEN_TTL)
    .sign(secretKey());
}

/** Returns the booking id for a valid hold token, or null. */
export async function verifyBookingHoldToken(token: unknown): Promise<string | null> {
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
