import { Booking } from "@/lib/db/models";

type OwnerArgs = {
  fillServiceId: string;
  guestEmail: string;
  clientId?: string | null;
};

function ownerFilter(args: { guestEmail: string; clientId?: string | null }) {
  const email = args.guestEmail.trim().toLowerCase();
  const owner: Record<string, unknown>[] = [];
  if (email) owner.push({ "guest.email": email });
  if (args.clientId) owner.push({ clientId: args.clientId });
  return owner;
}

/** Claim the soonest unused credit that covers this fill appointment. One credit can be claimed once. */
export async function claimPrepaidFillCredit(args: OwnerArgs & { fillStart: Date }) {
  const owner = ownerFilter(args);
  if (!owner.length) return null;

  const candidates = await Booking.find({
    "prepaidFill.role": "bundle",
    "prepaidFill.status": "available",
    "prepaidFill.fillServiceId": args.fillServiceId,
    "prepaidFill.expiresAt": { $gte: args.fillStart },
    start: { $lt: args.fillStart },
    status: { $in: ["confirmed", "completed"] },
    $or: owner,
  }).sort({ "prepaidFill.expiresAt": 1 });

  for (const candidate of candidates) {
    const claimed = await Booking.findOneAndUpdate(
      { _id: candidate._id, "prepaidFill.status": "available" },
      { $set: { "prepaidFill.status": "redeemed", "prepaidFill.redeemedAt": new Date() } },
      { new: true },
    );
    if (claimed) return claimed;
  }
  return null;
}

export async function linkRedeemedFill(sourceBookingId: unknown, fillBookingId: unknown) {
  if (!sourceBookingId || !fillBookingId) return;
  await Booking.updateOne(
    { _id: sourceBookingId },
    { $set: { "prepaidFill.redeemedBookingId": fillBookingId } },
  );
}

/**
 * Cancelling the fill uses up the credit. It is not returned, and the prepaid amount is not refunded.
 * A failed booking that never linked a fill appointment still uses releaseUnlinkedClaim.
 */
export async function forfeitRedeemedFill(sourceBookingId: unknown, fillBookingId: unknown) {
  if (!sourceBookingId || !fillBookingId) return;
  await Booking.updateOne(
    {
      _id: sourceBookingId,
      "prepaidFill.status": "redeemed",
      "prepaidFill.redeemedBookingId": fillBookingId,
    },
    { $set: { "prepaidFill.status": "forfeited" } },
  );
}

export async function releaseUnlinkedClaim(sourceBookingId: unknown) {
  if (!sourceBookingId) return;
  await Booking.updateOne(
    {
      _id: sourceBookingId,
      "prepaidFill.status": "redeemed",
      $or: [{ "prepaidFill.redeemedBookingId": null }, { "prepaidFill.redeemedBookingId": { $exists: false } }],
    },
    { $set: { "prepaidFill.status": "available", "prepaidFill.redeemedAt": null } },
  );
}
