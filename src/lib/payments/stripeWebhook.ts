import type Stripe from "stripe";

/**
 * Snapshot event types this webhook currently acts on.
 * Thin v1 notifications use the same names with a `v1.` prefix.
 */
export const HANDLED_SNAPSHOT_EVENT_TYPES = [
  "payment_intent.succeeded",
  "checkout.session.completed",
  "checkout.session.expired",
] as const;

export type HandledSnapshotEventType = (typeof HANDLED_SNAPSHOT_EVENT_TYPES)[number];

const HANDLED_SNAPSHOT_EVENT_TYPE_SET = new Set<string>(HANDLED_SNAPSHOT_EVENT_TYPES);

/**
 * Stripe SDK 22.3.1 types only a subset of thin notifications. Checkout and
 * PaymentIntent thin events arrive as unknown notifications at runtime, but
 * `parseEventNotification` still attaches `fetchEvent` / `fetchRelatedObject`.
 */
export type StripeThinEventNotification = {
  id: string;
  object: "v2.core.event";
  type: string;
  related_object?: {
    id: string;
    type: string;
    url: string;
  } | null;
  fetchEvent?: () => Promise<unknown>;
  fetchRelatedObject?: () => Promise<unknown>;
};

export type VerifiedStripeWebhook =
  | { kind: "snapshot"; event: Stripe.Event }
  | { kind: "thin"; notification: StripeThinEventNotification };

export type ResolvedThinEvent =
  | { action: "ignore"; type: string }
  | { action: "unavailable"; type: string; reason: string }
  | {
      action: "handle";
      type: HandledSnapshotEventType;
      object: Stripe.PaymentIntent | Stripe.Checkout.Session;
    };

export function peekStripePayloadObject(body: string): string | null {
  try {
    const parsed = JSON.parse(body) as { object?: unknown };
    return typeof parsed?.object === "string" ? parsed.object : null;
  } catch {
    return null;
  }
}

export function isThinEventPayload(body: string): boolean {
  return peekStripePayloadObject(body) === "v2.core.event";
}

export function toSnapshotEventType(type: string): string {
  return type.startsWith("v1.") ? type.slice(3) : type;
}

export function isHandledSnapshotEventType(type: string): type is HandledSnapshotEventType {
  return HANDLED_SNAPSHOT_EVENT_TYPE_SET.has(type);
}

export function isInaccessibleStripeResource(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const candidate = err as { statusCode?: number; code?: string; raw?: { code?: string } };
  const code = candidate.code ?? candidate.raw?.code;
  return candidate.statusCode === 404 || code === "resource_missing";
}

function asThinNotification(value: unknown): StripeThinEventNotification {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid thin event notification");
  }
  const notification = value as StripeThinEventNotification;
  if (notification.object !== "v2.core.event" || typeof notification.type !== "string") {
    throw new Error("Invalid thin event notification");
  }
  return notification;
}

/**
 * Verify a Stripe webhook payload and parse either a snapshot Event or a
 * thin `v2.core.event` notification. Signature failures throw.
 */
export function verifyStripeWebhookPayload(opts: {
  stripe: Stripe;
  body: string;
  signature: string;
  secret: string;
}): VerifiedStripeWebhook {
  const { stripe, body, signature, secret } = opts;

  if (isThinEventPayload(body)) {
    const notification = asThinNotification(
      stripe.parseEventNotification(body, signature, secret),
    );
    return { kind: "thin", notification };
  }

  try {
    const event = stripe.webhooks.constructEvent(body, signature, secret);
    return { kind: "snapshot", event };
  } catch (err) {
    // constructEvent verifies the signature before rejecting thin payloads.
    // Fall back if a thin notification was not detected by the object peek.
    const message = err instanceof Error ? err.message : "";
    if (message.includes("parseEventNotification")) {
      const notification = asThinNotification(
        stripe.parseEventNotification(body, signature, secret),
      );
      return { kind: "thin", notification };
    }
    throw err;
  }
}

/**
 * Local-dev fallback when STRIPE_WEBHOOK_SECRET is unset: parse without
 * verifying the signature. Production callers must not use this.
 */
export function parseUnverifiedStripeWebhookPayload(body: string): VerifiedStripeWebhook {
  const parsed = JSON.parse(body) as { object?: string };
  if (parsed?.object === "v2.core.event") {
    return { kind: "thin", notification: asThinNotification(parsed) };
  }
  return { kind: "snapshot", event: parsed as Stripe.Event };
}

async function retrieveRelatedObject(
  stripe: Stripe,
  notification: StripeThinEventNotification,
): Promise<unknown> {
  if (typeof notification.fetchRelatedObject === "function") {
    return notification.fetchRelatedObject();
  }

  const related = notification.related_object;
  if (!related?.id) return null;

  const relatedType = related.type.replace(/^v1\./, "");
  if (relatedType === "payment_intent" || related.url?.includes("/payment_intents/")) {
    return stripe.paymentIntents.retrieve(related.id);
  }
  if (relatedType === "checkout.session" || related.url?.includes("/checkout/sessions/")) {
    return stripe.checkout.sessions.retrieve(related.id);
  }
  return null;
}

function isDeletedResource(value: unknown): boolean {
  return Boolean(
    value &&
      typeof value === "object" &&
      "deleted" in value &&
      (value as { deleted?: unknown }).deleted === true,
  );
}

/**
 * Map a verified thin notification onto the snapshot event types the existing
 * handlers already understand. Unhandled types are ignored without an API call.
 * Missing or deleted related objects are treated as unavailable so Stripe
 * receives 200 instead of retrying forever.
 */
export async function resolveThinEventNotification(
  stripe: Stripe,
  notification: StripeThinEventNotification,
): Promise<ResolvedThinEvent> {
  const snapshotType = toSnapshotEventType(notification.type);
  if (!isHandledSnapshotEventType(snapshotType)) {
    return { action: "ignore", type: notification.type };
  }

  try {
    const related = await retrieveRelatedObject(stripe, notification);
    if (!related || isDeletedResource(related)) {
      if (typeof notification.fetchEvent === "function") {
        try {
          await notification.fetchEvent();
        } catch (fetchErr) {
          if (!isInaccessibleStripeResource(fetchErr)) {
            console.error("[Stripe Webhook]: failed to fetch thin event after missing related object", fetchErr);
          }
        }
      }
      return {
        action: "unavailable",
        type: snapshotType,
        reason: related ? "related_object_deleted" : "related_object_missing",
      };
    }

    return {
      action: "handle",
      type: snapshotType,
      object: related as Stripe.PaymentIntent | Stripe.Checkout.Session,
    };
  } catch (err) {
    if (isInaccessibleStripeResource(err)) {
      if (typeof notification.fetchEvent === "function") {
        try {
          await notification.fetchEvent();
        } catch (fetchErr) {
          if (!isInaccessibleStripeResource(fetchErr)) {
            console.error("[Stripe Webhook]: failed to fetch thin event after inaccessible related object", fetchErr);
          }
        }
      }
      return {
        action: "unavailable",
        type: snapshotType,
        reason: "related_object_inaccessible",
      };
    }
    throw err;
  }
}
