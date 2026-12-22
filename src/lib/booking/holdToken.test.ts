import { test } from "node:test";
import assert from "node:assert/strict";
import { SignJWT } from "jose";

import { signBookingHoldToken, verifyBookingHoldToken } from "./holdToken";

process.env.JWT_SECRET = "test-booking-hold-secret-1234567890";
const bookingId = "6a6fd62761dda32cf4b924ee";

test("round-trips a booking hold id", async () => {
  const token = await signBookingHoldToken(bookingId);
  assert.equal(await verifyBookingHoldToken(token), bookingId);
});

test("rejects missing, malformed, and tampered hold tokens", async () => {
  assert.equal(await verifyBookingHoldToken(undefined), null);
  assert.equal(await verifyBookingHoldToken(""), null);
  assert.equal(await verifyBookingHoldToken("not-a-valid-jwt-token-at-all"), null);
  const token = await signBookingHoldToken(bookingId);
  assert.equal(await verifyBookingHoldToken(token.slice(0, -2) + "zz"), null);
});

test("rejects hold tokens with wrong secret, audience, or non-ObjectId subject", async () => {
  const wrongSecret = await new SignJWT({ bid: bookingId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(bookingId)
    .setAudience("booking_hold")
    .setIssuer("mariesthetics.ca")
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode("different-secret-different-secret-1234"));
  assert.equal(await verifyBookingHoldToken(wrongSecret), null);

  const wrongAudience = await new SignJWT({ bid: bookingId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(bookingId)
    .setAudience("studio_charge")
    .setIssuer("mariesthetics.ca")
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));
  assert.equal(await verifyBookingHoldToken(wrongAudience), null);

  const badId = await new SignJWT({ bid: "not-an-object-id" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("not-an-object-id")
    .setAudience("booking_hold")
    .setIssuer("mariesthetics.ca")
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));
  assert.equal(await verifyBookingHoldToken(badId), null);
});

test("rejects expired booking hold tokens", async () => {
  const expired = await new SignJWT({ bid: bookingId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(bookingId)
    .setAudience("booking_hold")
    .setIssuer("mariesthetics.ca")
    .setIssuedAt(1)
    .setExpirationTime(2)
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));
  assert.equal(await verifyBookingHoldToken(expired), null);
});
