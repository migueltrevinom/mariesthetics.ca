import { test } from "node:test";
import assert from "node:assert/strict";

import { signSession, verifySession } from "./jwt";
import { signBookingHoldToken } from "@/lib/booking/holdToken";
import { signBookingActionToken } from "@/lib/booking/bookingActionToken";

process.env.JWT_SECRET = "test-session-secret-1234567890abcdef";

test("signSession and verifySession round-trip client and manager sessions", async () => {
  const token = await signSession({
    sub: "6a6fd62761dda32cf4b924ee",
    role: "manager",
    email: "mari@mariesthetics.ca",
    name: "Marinelle",
  });
  const payload = await verifySession(token);
  assert.deepEqual(payload, {
    sub: "6a6fd62761dda32cf4b924ee",
    role: "manager",
    email: "mari@mariesthetics.ca",
    name: "Marinelle",
  });
});

test("verifySession rejects tampered tokens and non-session scoped tokens", async () => {
  const valid = await signSession({
    sub: "6a6fd62761dda32cf4b924ee",
    role: "client",
    email: "client@example.com",
    name: "Client",
  });
  assert.equal(await verifySession(valid.slice(0, -2) + "xx"), null);

  const holdToken = await signBookingHoldToken("6a6fd62761dda32cf4b924ee");
  assert.equal(await verifySession(holdToken), null);

  const actionToken = await signBookingActionToken("6a6fd62761dda32cf4b924ee");
  assert.equal(await verifySession(actionToken), null);
});
