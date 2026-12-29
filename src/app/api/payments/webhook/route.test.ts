import { afterEach, before, test } from "node:test";
import assert from "node:assert/strict";

process.env.STRIPE_SECRET_KEY = "sk_test_webhook_route";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_webhook_route";
process.env.MONGODB_URI = "mongodb://127.0.0.1:9/unused";

type PaymentDoc = {
  _id: string;
  status: string;
  kind: string;
  amountCents: number;
  save: () => Promise<PaymentDoc>;
};

type BookingDoc = {
  _id: string;
  status: string;
  start: Date;
  end: Date;
  holdExpiresAt: Date | null;
  paymentSummary: {
    totalCents: number;
    depositCents: number;
    paidCents: number;
    tipCents: number;
    discountCents: number;
    balanceDueCents: number;
  };
  guest?: { email?: string };
  save: () => Promise<BookingDoc>;
};

let POST: (req: Request) => Promise<Response>;
let stripe: import("stripe").default;
let paymentDoc: PaymentDoc;
let bookingDoc: BookingDoc;
let paymentSaveCount = 0;
let releasedBookingIds: string[] = [];
let originalParseEventNotification: import("stripe").default["parseEventNotification"];

function queryResult<T>(doc: T) {
  const query: Promise<T> & {
    populate: () => typeof query;
    select: () => typeof query;
    lean: () => Promise<T>;
  } = Promise.resolve(doc) as Promise<T> & {
    populate: () => typeof query;
    select: () => typeof query;
    lean: () => Promise<T>;
  };
  query.populate = () => query;
  query.select = () => query;
  query.lean = async () => doc;
  return query;
}

function signedRequest(payload: string, signature?: string | null) {
  const headers = new Headers();
  if (signature) headers.set("stripe-signature", signature);
  return new Request("http://localhost/api/payments/webhook", {
    method: "POST",
    headers,
    body: payload,
  });
}

function snapshotCheckoutPayload() {
  return JSON.stringify({
    id: "evt_snapshot_checkout",
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test_1",
        object: "checkout.session",
        metadata: { bookingId: "book_1", paymentId: "pay_1", kind: "deposit" },
      },
    },
  });
}

function thinPayload(type: string, relatedId = "cs_test_1") {
  return JSON.stringify({
    id: `evt_thin_${type}`,
    object: "v2.core.event",
    type,
    livemode: false,
    created: "2026-12-19T00:00:00.000Z",
    related_object: {
      id: relatedId,
      type: type.includes("payment_intent") ? "payment_intent" : "checkout.session",
      url: type.includes("payment_intent")
        ? `/v1/payment_intents/${relatedId}`
        : `/v1/checkout/sessions/${relatedId}`,
    },
  });
}

before(async () => {
  const mongoose = (await import("mongoose")).default;
  mongoose.connect = (async () => mongoose) as typeof mongoose.connect;

  const models = await import("@/lib/db/models");
  models.Payment.findById = (async () => paymentDoc) as unknown as typeof models.Payment.findById;
  models.Payment.find = (async () => [{ ...paymentDoc, status: paymentDoc.status }]) as unknown as typeof models.Payment.find;
  models.Payment.exists = (async () =>
    paymentDoc.status === "succeeded" ? { _id: paymentDoc._id } : null) as unknown as typeof models.Payment.exists;
  models.Payment.updateMany = (async () => ({ acknowledged: true })) as unknown as typeof models.Payment.updateMany;
  models.Booking.findById = ((() => queryResult(bookingDoc)) as unknown) as typeof models.Booking.findById;
  models.Booking.findOneAndUpdate = ((filter: { _id?: string }) => {
    if (bookingDoc.status === "held") {
      releasedBookingIds.push(String(filter._id ?? bookingDoc._id));
      const previous = { ...bookingDoc };
      bookingDoc.status = "expired";
      return queryResult(previous);
    }
    return queryResult(null);
  }) as unknown as typeof models.Booking.findOneAndUpdate;
  models.Booking.updateOne = (async () => ({ acknowledged: true })) as unknown as typeof models.Booking.updateOne;
  models.Manager.find = ((() => queryResult([])) as unknown) as typeof models.Manager.find;

  const stripeModule = await import("@/lib/payments/stripe");
  stripe = stripeModule.getStripe();
  originalParseEventNotification = stripe.parseEventNotification.bind(stripe);

  ({ POST } = await import("./route"));
});

afterEach(() => {
  stripe.parseEventNotification = originalParseEventNotification;
});

function resetDocs(status: string = "pending") {
  paymentSaveCount = 0;
  releasedBookingIds = [];
  paymentDoc = {
    _id: "pay_1",
    status,
    kind: "deposit",
    amountCents: 2500,
    save: async () => {
      paymentSaveCount += 1;
      return paymentDoc;
    },
  };
  bookingDoc = {
    _id: "book_1",
    status: "held",
    start: new Date("2026-12-26T18:00:00.000Z"),
    end: new Date("2026-12-26T19:00:00.000Z"),
    holdExpiresAt: new Date(),
    paymentSummary: {
      totalCents: 10000,
      depositCents: 2500,
      paidCents: 0,
      tipCents: 0,
      discountCents: 0,
      balanceDueCents: 10000,
    },
    guest: { email: "client@example.com" },
    save: async () => bookingDoc,
  };
}

function stubThinFetch(related: unknown, fetchEventImpl?: () => Promise<unknown>) {
  let fetchedRelated = 0;
  let fetchedEvent = 0;
  stripe.parseEventNotification = ((...args: Parameters<typeof originalParseEventNotification>) => {
    const notification = originalParseEventNotification(...args) as unknown as {
      id: string;
      fetchRelatedObject: () => Promise<unknown>;
      fetchEvent: () => Promise<unknown>;
    };
    notification.fetchRelatedObject = async () => {
      fetchedRelated += 1;
      if (related instanceof Error) throw related;
      return related;
    };
    notification.fetchEvent = async () => {
      fetchedEvent += 1;
      if (fetchEventImpl) return fetchEventImpl();
      return { id: notification.id, object: "v2.core.event" };
    };
    return notification;
  }) as typeof stripe.parseEventNotification;
  return {
    get fetchedRelated() {
      return fetchedRelated;
    },
    get fetchedEvent() {
      return fetchedEvent;
    },
  };
}

test("returns 400 when the Stripe signature header is missing", async () => {
  resetDocs();
  const res = await POST(signedRequest(snapshotCheckoutPayload(), null));
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "Missing signature" });
});

test("returns 400 when a snapshot signature is invalid", async () => {
  resetDocs();
  const payload = snapshotCheckoutPayload();
  const res = await POST(signedRequest(payload, "t=1,v1=invalid"));
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "Invalid webhook" });
});

test("returns 400 when a thin event signature is invalid", async () => {
  resetDocs();
  const payload = thinPayload("v1.checkout.session.completed");
  const res = await POST(signedRequest(payload, "t=1,v1=invalid"));
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: "Invalid webhook" });
});

test("accepts a valid signed snapshot event and confirms the booking", async () => {
  resetDocs();
  const payload = snapshotCheckoutPayload();
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { received: true });
  assert.equal(paymentDoc.status, "succeeded");
  assert.equal(bookingDoc.status, "confirmed");
  assert.equal(paymentSaveCount, 1);
});

test("accepts an unhandled snapshot event with 200", async () => {
  resetDocs();
  const payload = JSON.stringify({
    id: "evt_snapshot_customer",
    object: "event",
    type: "customer.created",
    data: { object: { id: "cus_123", object: "customer" } },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { received: true });
  assert.equal(paymentDoc.status, "pending");
});

test("verifies a thin checkout notification, fetches the session, and confirms the booking", async () => {
  resetDocs();
  const fetches = stubThinFetch({
    id: "cs_test_1",
    object: "checkout.session",
    metadata: { bookingId: "book_1", paymentId: "pay_1", kind: "deposit" },
  });
  const payload = thinPayload("v1.checkout.session.completed");
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { received: true });
  assert.equal(fetches.fetchedRelated, 1);
  assert.equal(paymentDoc.status, "succeeded");
  assert.equal(bookingDoc.status, "confirmed");
});

test("routes a thin payment_intent.succeeded notification through the existing handler", async () => {
  resetDocs();
  const fetches = stubThinFetch({
    id: "pi_test_1",
    object: "payment_intent",
    metadata: { bookingId: "book_1", paymentId: "pay_1", kind: "deposit" },
  });
  const payload = thinPayload("v1.payment_intent.succeeded", "pi_test_1");
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.equal(fetches.fetchedRelated, 1);
  assert.equal(paymentDoc.status, "succeeded");
  assert.equal(bookingDoc.status, "confirmed");
});

test("releases a held booking for a thin checkout.session.expired notification", async () => {
  resetDocs();
  stubThinFetch({
    id: "cs_test_expired",
    object: "checkout.session",
    metadata: { bookingId: "book_1", kind: "deposit" },
  });
  const payload = thinPayload("v1.checkout.session.expired", "cs_test_expired");
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.deepEqual(releasedBookingIds, ["book_1"]);
});

test("acknowledges unhandled thin event types with 200 and does not fetch", async () => {
  resetDocs();
  const fetches = stubThinFetch({ id: "ed_123" });
  const payload = thinPayload("v2.core.event_destination.ping", "ed_123");
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { received: true });
  assert.equal(fetches.fetchedRelated, 0);
  assert.equal(paymentDoc.status, "pending");
});

test("acknowledges a thin event whose related object is inaccessible", async () => {
  resetDocs();
  const missing = new Error("No such checkout.session") as Error & { statusCode: number; code: string };
  missing.statusCode = 404;
  missing.code = "resource_missing";
  const fetches = stubThinFetch(missing);
  const payload = thinPayload("v1.checkout.session.completed");
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { received: true });
  assert.equal(fetches.fetchedRelated, 1);
  assert.equal(fetches.fetchedEvent, 1);
  assert.equal(paymentDoc.status, "pending");
});

test("does not re-save or treat a duplicate succeeded payment as a new confirmation", async () => {
  resetDocs("succeeded");
  const payload = snapshotCheckoutPayload();
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await POST(signedRequest(payload, signature));
  assert.equal(res.status, 200);
  assert.equal(paymentSaveCount, 0);
  assert.equal(bookingDoc.status, "confirmed");
});
