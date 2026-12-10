import { connectDb } from "@/lib/db/connect";
import { Booking } from "@/lib/db/models";

export async function expireStaleHolds() {
  await connectDb();
  const now = new Date();
  await Booking.updateMany(
    {
      status: "held",
      holdExpiresAt: { $lte: now },
      "prepaidFill.role": "bundle",
      "prepaidFill.status": { $in: ["pending", "available"] },
    },
    { $set: { "prepaidFill.status": "void" } },
  );
  const result = await Booking.updateMany(
    {
      status: "held",
      holdExpiresAt: { $lte: now },
    },
    {
      $set: { status: "expired" },
    },
  );
  return { expired: result.modifiedCount };
}
