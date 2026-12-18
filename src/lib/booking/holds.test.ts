import { test } from "node:test";
import assert from "node:assert/strict";

import { buildStaleHoldFilter, STRIPE_HOLD_MINUTES } from "./holds";
import { isStripeTestKey, isStripeTestKeyInProduction } from "../payments/stripe";

test("buildStaleHoldFilter targets both expired holdExpiresAt and legacy null-expiry stripe holds", () => {
  const now = new Date("2026-12-18T16:30:00.000Z");
  const filter = buildStaleHoldFilter(now);

  assert.equal(filter.status, "held");
  assert.equal(filter.$or.length, 2);
  assert.deepEqual(filter.$or[0], { holdExpiresAt: { $lte: now } });
  assert.deepEqual(filter.$or[1], {
    depositMethod: "stripe",
    holdExpiresAt: null,
    createdAt: { $lte: new Date(now.getTime() - STRIPE_HOLD_MINUTES * 60_000) },
  });
});

test("detects Stripe test keys and flags them on production hosts", () => {
  assert.equal(isStripeTestKey("sk_test_123"), true);
  assert.equal(isStripeTestKey("sk_live_123"), false);
  assert.equal(isStripeTestKey(""), false);

  assert.equal(isStripeTestKeyInProduction("mariesthetics.ca", "sk_test_123"), true);
  assert.equal(isStripeTestKeyInProduction("mariesthetics.ca", "sk_live_123"), false);
  assert.equal(isStripeTestKeyInProduction("localhost:3000", "sk_test_123"), false);
});
