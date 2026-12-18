import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db/connect";
import { Booking, Payment } from "@/lib/db/models";
import { getSession } from "@/lib/auth/jwt";
import { verifyBookingHoldToken } from "@/lib/booking/holdToken";
import { isBookingOwnerOrManager } from "@/lib/booking/bookingActionToken";

const safeHttpsUrl = z
  .string()
  .url()
  .refine((val) => {
    try {
      return new URL(val).protocol === "https:";
    } catch {
      return false;
    }
  }, "Proof URL must use https://");

const bodySchema = z.object({
  proofUrl: safeHttpsUrl.optional(),
  note: z.string().trim().min(1).max(500),
  holdToken: z.string().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = bodySchema.parse(await req.json());
    await connectDb();

    const booking = await Booking.findById(id);
    if (!booking || booking.status !== "held") {
      return NextResponse.json(
        { error: "Booking is not awaiting e-Transfer proof" },
        { status: 400 },
      );
    }

    const tokenBookingId = body.holdToken
      ? await verifyBookingHoldToken(body.holdToken)
      : null;
    const hasValidToken = tokenBookingId === String(booking._id);
    if (!hasValidToken) {
      const session = await getSession();
      if (!isBookingOwnerOrManager(booking, session)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    if (booking.holdExpiresAt && booking.holdExpiresAt < new Date()) {
      booking.status = "expired";
      await booking.save();
      return NextResponse.json(
        { error: "Hold expired. Please book again." },
        { status: 400 },
      );
    }

    booking.etransferProofUrl = body.proofUrl ?? "";
    booking.etransferNote = body.note;
    await booking.save();

    await Payment.findOneAndUpdate(
      { bookingId: booking._id, kind: "deposit", method: "etransfer" },
      {
        $set: {
          proofUrl: body.proofUrl ?? "",
          note: body.note,
          status: "pending",
        },
      },
    );

    return NextResponse.json({
      ok: true,
      message: "Proof submitted. We will confirm your appointment shortly.",
      bookingId: String(booking._id),
      status: booking.status,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to submit proof" }, { status: 500 });
  }
}
