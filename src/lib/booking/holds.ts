import { connectDb } from "@/lib/db/connect";
import { Booking, Coupon, Payment } from "@/lib/db/models";

/** Unpaid Stripe Checkout holds expire after 30 minutes (Stripe Checkout minimum expires_at). */
export const STRIPE_HOLD_MINUTES = 30;

export function buildStaleHoldFilter(now: Date = new Date()) {
  const legacyCutoff = new Date(now.getTime() - STRIPE_HOLD_MINUTES * 60_000);
  return {
    status: "held",
    $or: [
      { holdExpiresAt: { $lte: now } },
      {
        depositMethod: "stripe",
        holdExpiresAt: null,
        createdAt: { $lte: legacyCutoff },
      },
    ],
  };
}

export async function expireStaleHolds(now: Date = new Date()) {
  await connectDb();
  const staleFilter = buildStaleHoldFilter(now);
  const staleBookings = await Booking.find(staleFilter)
    .select("_id couponId")
    .lean();

  if (staleBookings.length === 0) {
    return { expired: 0 };
  }

  const staleIds = staleBookings.map((b) => b._id);

  await Booking.updateMany(
    {
      _id: { $in: staleIds },
      status: "held",
      "prepaidFill.role": "bundle",
      "prepaidFill.status": { $in: ["pending", "available"] },
    },
    { $set: { "prepaidFill.status": "void" } },
  );

  const result = await Booking.updateMany(
    {
      _id: { $in: staleIds },
      status: "held",
    },
    {
      $set: { status: "expired" },
    },
  );

  await Payment.updateMany(
    {
      bookingId: { $in: staleIds },
      status: "pending",
    },
    {
      $set: { status: "cancelled" },
    },
  );

  return { expired: result.modifiedCount };
}

export type ReleaseHoldResult =
  | { released: true; bookingId: string }
  | { released: false; reason: "already_paid" | "not_held" };

/**
 * Releases an unpaid held booking (e.g. when a client cancels Stripe Checkout,
 * Stripe session expires, or checkout creation fails). Never affects confirmed
 * bookings or bookings that already have a succeeded payment.
 */
export async function releaseHeldBooking(bookingId: string): Promise<ReleaseHoldResult> {
  await connectDb();

  const succeededPayment = await Payment.exists({
    bookingId,
    status: "succeeded",
  });
  if (succeededPayment) {
    return { released: false, reason: "already_paid" };
  }

  const previous = await Booking.findOneAndUpdate(
    { _id: bookingId, status: "held" },
    { $set: { status: "expired" } },
    { returnDocument: "before" },
  ).lean();

  if (!previous) {
    return { released: false, reason: "not_held" };
  }

  if (
    previous.prepaidFill?.role === "bundle" &&
    (previous.prepaidFill.status === "pending" || previous.prepaidFill.status === "available")
  ) {
    await Booking.updateOne(
      { _id: previous._id },
      { $set: { "prepaidFill.status": "void" } },
    );
  }

  await Payment.updateMany(
    { bookingId: previous._id, status: "pending" },
    { $set: { status: "cancelled" } },
  );

  if (previous.couponId) {
    await Coupon.updateOne(
      { _id: previous.couponId, redemptionCount: { $gt: 0 } },
      { $inc: { redemptionCount: -1 } },
    );
  }

  return { released: true, bookingId: String(previous._id) };
}
