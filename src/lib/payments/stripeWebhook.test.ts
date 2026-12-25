import { test } from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";

import {
  isThinEventPayload,
  parseUnverifiedStripeWebhookPayload,
  resolveThinEventNotification,
  toSnapshotEventType,
  verifyStripeWebhookPayload,
  type StripeThinEventNotification,
} from "./stripeWebhook";

const secret = "whsec_test_stripe_webhook_helpers";
const stripe = new Stripe("sk_test_webhook_helpers");

function sign(payload: string) {
  return stripe.webhooks.generateTestHeaderString({ payload, secret });
}

function snapshotPayload(type = "checkout.session.completed") {
  return JSON.stringify({
    id: "evt_snapshot_1",
    object: "event",
    type,
    data: {
      object: {
        id: "cs_test_1",
        object: "checkout.session",
        metadata: { bookingId: "book_1", paymentId: "pay_1", kind: "deposit" },
      },
    },
  });
}

function thinPayload(type = "v1.checkout.session.completed") {
  return JSON.stringify({
    id: "evt_thin_1",
    object: "v2.core.event",
    type,
    livemode: false,
    created: "2026-12-19T00:00:00.000Z",
    related_object: {
      id: "cs_test_1",
      type: "checkout.session",
      url: "/v1/checkout/sessions/cs_test_1",
    },
  });
}

test("detects thin v2.core.event payloads and maps v1 thin types to snapshot names", () => {
  assert.equal(isThinEventPayload(thinPayload()), true);
  assert.equal(isThinEventPayload(snapshotPayload()), false);
  assert.equal(toSnapshotEventType("v1.checkout.session.completed"), "checkout.session.completed");
  assert.equal(toSnapshotEventType("payment_intent.succeeded"), "payment_intent.succeeded");
});

test("verifies and parses a signed snapshot event", () => {
  const body = snapshotPayload();
  const verified = verifyStripeWebhookPayload({
    stripe,
    body,
    signature: sign(body),
    secret,
  });
  assert.equal(verified.kind, "snapshot");
  if (verified.kind !== "snapshot") return;
  assert.equal(verified.event.type, "checkout.session.completed");
  assert.equal(verified.event.data.object.id, "cs_test_1");
});

test("verifies and parses a signed thin event notification", () => {
  const body = thinPayload();
  const verified = verifyStripeWebhookPayload({
    stripe,
    body,
    signature: sign(body),
    secret,
  });
  assert.equal(verified.kind, "thin");
  if (verified.kind !== "thin") return;
  assert.equal(verified.notification.object, "v2.core.event");
  assert.equal(verified.notification.type, "v1.checkout.session.completed");
  assert.equal(typeof verified.notification.fetchRelatedObject, "function");
  assert.equal(typeof verified.notification.fetchEvent, "function");
});

test("rejects snapshot and thin payloads with an invalid signature", () => {
  const snapshot = snapshotPayload();
  const thin = thinPayload();
  assert.throws(() =>
    verifyStripeWebhookPayload({
      stripe,
      body: snapshot,
      signature: sign(snapshot).replace(/v1=.*/, "v1=deadbeef"),
      secret,
    }),
  );
  assert.throws(() =>
    verifyStripeWebhookPayload({
      stripe,
      body: thin,
      signature: "t=1,v1=invalid",
      secret,
    }),
  );
});

test("resolves a handled thin notification by fetching the related object", async () => {
  let fetchedRelated = 0;
  let fetchedEvent = 0;
  const notification: StripeThinEventNotification = {
    id: "evt_thin_1",
    object: "v2.core.event",
    type: "v1.checkout.session.completed",
    related_object: {
      id: "cs_test_1",
      type: "checkout.session",
      url: "/v1/checkout/sessions/cs_test_1",
    },
    fetchRelatedObject: async () => {
      fetchedRelated += 1;
      return {
        id: "cs_test_1",
        object: "checkout.session",
        metadata: { bookingId: "book_1", paymentId: "pay_1", kind: "deposit" },
      };
    },
    fetchEvent: async () => {
      fetchedEvent += 1;
      return { id: "evt_thin_1", object: "v2.core.event" };
    },
  };

  const resolved = await resolveThinEventNotification(stripe, notification);
  assert.equal(resolved.action, "handle");
  if (resolved.action !== "handle") return;
  assert.equal(resolved.type, "checkout.session.completed");
  assert.equal(resolved.object.id, "cs_test_1");
  assert.equal(fetchedRelated, 1);
  assert.equal(fetchedEvent, 0);
});

test("ignores unhandled thin event types without fetching", async () => {
  let fetched = 0;
  const resolved = await resolveThinEventNotification(stripe, {
    id: "evt_thin_ping",
    object: "v2.core.event",
    type: "v2.core.event_destination.ping",
    related_object: {
      id: "ed_123",
      type: "v2.core.event_destination",
      url: "/v2/core/event_destinations/ed_123",
    },
    fetchRelatedObject: async () => {
      fetched += 1;
      return {};
    },
    fetchEvent: async () => {
      fetched += 1;
      return {};
    },
  });
  assert.deepEqual(resolved, { action: "ignore", type: "v2.core.event_destination.ping" });
  assert.equal(fetched, 0);
});

test("treats a deleted or inaccessible related object as unavailable", async () => {
  const missing = await resolveThinEventNotification(stripe, {
    id: "evt_thin_missing",
    object: "v2.core.event",
    type: "v1.payment_intent.succeeded",
    related_object: {
      id: "pi_missing",
      type: "payment_intent",
      url: "/v1/payment_intents/pi_missing",
    },
    fetchRelatedObject: async () => {
      const err = new Error("No such payment_intent") as Error & { statusCode: number; code: string };
      err.statusCode = 404;
      err.code = "resource_missing";
      throw err;
    },
    fetchEvent: async () => ({ id: "evt_thin_missing", object: "v2.core.event" }),
  });
  assert.equal(missing.action, "unavailable");

  const deleted = await resolveThinEventNotification(stripe, {
    id: "evt_thin_deleted",
    object: "v2.core.event",
    type: "v1.checkout.session.expired",
    related_object: {
      id: "cs_deleted",
      type: "checkout.session",
      url: "/v1/checkout/sessions/cs_deleted",
    },
    fetchRelatedObject: async () => ({ id: "cs_deleted", deleted: true }),
    fetchEvent: async () => ({ id: "evt_thin_deleted", object: "v2.core.event" }),
  });
  assert.equal(deleted.action, "unavailable");
});

test("rethrows transient related-object fetch failures", async () => {
  await assert.rejects(
    () =>
      resolveThinEventNotification(stripe, {
        id: "evt_thin_retry",
        object: "v2.core.event",
        type: "v1.checkout.session.completed",
        related_object: {
          id: "cs_retry",
          type: "checkout.session",
          url: "/v1/checkout/sessions/cs_retry",
        },
        fetchRelatedObject: async () => {
          const err = new Error("Stripe unavailable") as Error & { statusCode: number };
          err.statusCode = 500;
          throw err;
        },
      }),
    /Stripe unavailable/,
  );
});

test("parses unverified local payloads for both snapshot and thin events", () => {
  const snapshot = parseUnverifiedStripeWebhookPayload(snapshotPayload("customer.created"));
  assert.equal(snapshot.kind, "snapshot");
  const thin = parseUnverifiedStripeWebhookPayload(thinPayload("v1.payment_intent.succeeded"));
  assert.equal(thin.kind, "thin");
});
