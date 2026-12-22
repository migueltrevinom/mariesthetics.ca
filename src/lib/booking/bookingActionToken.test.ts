import { test } from "node:test";
import assert from "node:assert/strict";

import {
  signBookingActionToken,
  verifyBookingActionToken,
  isBookingOwnerOrManager,
} from "./bookingActionToken";
import { signBookingHoldToken } from "./holdToken";

process.env.JWT_SECRET = "test-security-secret-1234567890abcdef";
const bookingId = "6a6fd62761dda32cf4b924ee";

test("bookingActionToken round-trips and rejects hold tokens or tampered tokens", async () => {
  const token = await signBookingActionToken(bookingId);
  assert.equal(await verifyBookingActionToken(token), bookingId);
  assert.equal(await verifyBookingActionToken(token.slice(0, -2) + "aa"), null);

  // Scoped audience isolation: hold token cannot be accepted as a receipt action token
  const holdToken = await signBookingHoldToken(bookingId);
  assert.equal(await verifyBookingActionToken(holdToken), null);
});

test("isBookingOwnerOrManager enforces manager or matching clientId/email ownership", () => {
  const booking = { clientId: "507f1f77bcf86cd799439011", guest: { email: "Sarah@Example.com" } };

  assert.equal(isBookingOwnerOrManager(booking, null), false);
  assert.equal(
    isBookingOwnerOrManager(booking, { sub: "other", role: "manager", email: "admin@mariesthetics.ca", name: "Mari" }),
    true,
  );
  assert.equal(
    isBookingOwnerOrManager(booking, { sub: "507f1f77bcf86cd799439011", role: "client", email: "other@example.com", name: "Sarah" }),
    true,
  );
  assert.equal(
    isBookingOwnerOrManager(booking, { sub: "different-id", role: "client", email: "sarah@example.com", name: "Sarah" }),
    true,
  );
  assert.equal(
    isBookingOwnerOrManager(booking, { sub: "different-id", role: "client", email: "intruder@example.com", name: "Intruder" }),
    false,
  );
});
