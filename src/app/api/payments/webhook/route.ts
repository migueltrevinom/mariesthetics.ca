import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db/connect";
import { Booking, Client, ClientSubscription, Payment } from "@/lib/db/models";
import { config } from "@/lib/config";
import { isProductionRuntime } from "@/lib/runtimeEnv";
import { getStripe } from "@/lib/payments/stripe";
import type Stripe from "stripe";
import { notifyAdminsOfBooking, notifyClientOfBooking } from "@/lib/mailgun/notifications";
import { markStudioChargePaid } from "@/lib/payments/studioCharge";
import { syncPrepaidFillWithBookingStatus } from "@/lib/booking/prepaidFill";
import { releaseHeldBooking } from "@/lib/booking/holds";
import {
  parseUnverifiedStripeWebhookPayload,
  resolveThinEventNotification,
  verifyStripeWebhookPayload,
  type VerifiedStripeWebhook,
} from "@/lib/payments/stripeWebhook";

async function applySucceededPayment(meta: {
  bookingId?: string;
  paymentId?: string;
  kind?: string;
}) {
  if (!meta.bookingId || !meta.paymentId) return;

  await connectDb();
  const payment = await Payment.findById(meta.paymentId);
  const booking = await Booking.findById(meta.bookingId);
  if (!payment || !booking) return;

  const alreadySucceeded = payment.status === "succeeded";
  if (!alreadySucceeded) {
    payment.status = "succeeded";
    payment.confirmedAt = new Date();
    await payment.save();
  }

  const summary = booking.paymentSummary ?? {
    totalCents: 0,
    depositCents: 0,
    paidCents: 0,
    tipCents: 0,
    discountCents: 0,
    balanceDueCents: 0,
  };

  const succeededPayments = await Payment.find({
    bookingId: booking._id,
    status: "succeeded",
  });
  const nonTipSucceeded = succeededPayments
    .filter((p) => p.kind !== "tip")
    .reduce((sum, p) => sum + (p.amountCents || 0), 0);
  const tipSucceeded = succeededPayments
    .filter((p) => p.kind === "tip")
    .reduce((sum, p) => sum + (p.amountCents || 0), 0);

  const netServicePrice = Math.max(0, (summary.totalCents ?? 0) - (summary.discountCents ?? 0));
  const totalAll = succeededPayments.reduce((sum, p) => sum + (p.amountCents || 0), 0);
  const impliedTip = Math.max(0, totalAll - netServicePrice);

  summary.tipCents = Math.max(summary.tipCents ?? 0, tipSucceeded, impliedTip);
  const rawPaid = Math.max(summary.paidCents ?? 0, nonTipSucceeded);
  summary.paidCents = netServicePrice > 0 ? Math.min(netServicePrice, rawPaid) : rawPaid;
  summary.balanceDueCents = Math.max(0, netServicePrice - summary.paidCents);

  booking.paymentSummary = summary;

  if (meta.kind === "deposit") {
    booking.status = "confirmed";
    booking.holdExpiresAt = null;
  }

  syncPrepaidFillWithBookingStatus(booking);
  await booking.save();

  const eventType =
    meta.kind === "deposit"
      ? "deposit_paid"
      : meta.kind === "balance"
        ? "balance_paid"
        : meta.kind === "tip" || meta.kind === "custom"
          ? "payment_paid"
          : null;

  if (eventType && !alreadySucceeded) {
    void notifyAdminsOfBooking({
      bookingId: String(booking._id),
      eventType,
      chargeCents: payment.amountCents,
    });
    void notifyClientOfBooking({
      bookingId: String(booking._id),
      kind: meta.kind as "deposit" | "balance" | "tip" | "custom" | undefined,
      chargeCents: payment.amountCents,
    });
  }
}

export async function POST(req: Request) {
  const stripe = getStripe();
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();

  let verified: VerifiedStripeWebhook;

  try {
    if (!config.stripeWebhookSecret) {
      if (isProductionRuntime(req.headers.get("x-forwarded-host") || req.headers.get("host"))) {
        console.error("[Stripe Webhook]: STRIPE_WEBHOOK_SECRET is not configured in production!");
        return NextResponse.json({ error: "Webhook verification not configured" }, { status: 503 });
      }
      // Local dev fallback only: parse JSON without verification
      verified = parseUnverifiedStripeWebhookPayload(body);
    } else {
      if (!signature) {
        return NextResponse.json({ error: "Missing signature" }, { status: 400 });
      }
      verified = verifyStripeWebhookPayload({
        stripe,
        body,
        signature,
        secret: config.stripeWebhookSecret,
      });
    }
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }

  try {
    let eventType: string;
    let eventObject: Stripe.PaymentIntent | Stripe.Checkout.Session | Stripe.Event.Data.Object;

    if (verified.kind === "thin") {
      const resolved = await resolveThinEventNotification(stripe, verified.notification);
      if (resolved.action !== "handle") {
        if (resolved.action === "unavailable") {
          console.warn(
            `[Stripe Webhook]: ignoring thin event ${verified.notification.id} (${verified.notification.type}): ${resolved.reason}`,
          );
        }
        return NextResponse.json({ received: true });
      }
      eventType = resolved.type;
      eventObject = resolved.object;
    } else {
      eventType = verified.event.type;
      eventObject = verified.event.data.object;
    }

    switch (eventType) {
      case "payment_intent.succeeded": {
        const intent = eventObject as Stripe.PaymentIntent;
        await applySucceededPayment({
          bookingId: intent.metadata?.bookingId,
          paymentId: intent.metadata?.paymentId,
          kind: intent.metadata?.kind,
        });
        if (intent.metadata?.tipPaymentId) {
          await applySucceededPayment({
            bookingId: intent.metadata?.bookingId,
            paymentId: intent.metadata?.tipPaymentId,
            kind: "tip",
          });
        }
        break;
      }
      case "checkout.session.completed": {
        const session = eventObject as Stripe.Checkout.Session;
        if (session.metadata?.kind === "studio_charge" && session.metadata.studioChargeId) {
          await markStudioChargePaid(session.metadata.studioChargeId, session.id);
          break;
        }
        if (session.metadata?.kind === "subscription_initial" && session.metadata.subscriptionId) {
          await connectDb();
          const sub = await ClientSubscription.findByIdAndUpdate(
            session.metadata.subscriptionId,
            { $set: { status: "active", stripeSubscriptionId: session.id } },
            { returnDocument: "after" },
          );
          if (sub?.clientId) {
            await Client.updateOne(
              { _id: sub.clientId },
              { $addToSet: { activeSubscriptions: sub._id } },
            );
          }
          break;
        }
        await applySucceededPayment({
          bookingId: session.metadata?.bookingId,
          paymentId: session.metadata?.paymentId,
          kind: session.metadata?.kind,
        });
        if (session.metadata?.tipPaymentId) {
          await applySucceededPayment({
            bookingId: session.metadata?.bookingId,
            paymentId: session.metadata?.tipPaymentId,
            kind: "tip",
          });
        }
        break;
      }
      case "checkout.session.expired": {
        const session = eventObject as Stripe.Checkout.Session;
        if (session.metadata?.bookingId && session.metadata?.kind === "deposit") {
          await releaseHeldBooking(session.metadata.bookingId);
        }
        break;
      }
      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
