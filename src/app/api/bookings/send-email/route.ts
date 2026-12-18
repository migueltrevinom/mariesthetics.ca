import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db/connect";
import { Booking } from "@/lib/db/models";
import { getSession } from "@/lib/auth/jwt";
import {
  isBookingOwnerOrManager,
  verifyBookingActionToken,
} from "@/lib/booking/bookingActionToken";
import { notifyClientOfBooking } from "@/lib/mailgun/notifications";

const bodySchema = z.object({
  bookingId: z.string().min(1),
  email: z.string().email().optional(),
  kind: z.enum(["deposit", "balance", "tip", "custom"]).optional(),
  amountCents: z.number().int().nonnegative().optional(),
  actionToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const { bookingId, email: overrideEmail, kind, amountCents, actionToken } =
      bodySchema.parse(await req.json());

    await connectDb();
    const booking = await Booking.findById(bookingId)
      .select("_id clientId guest.email paymentSummary")
      .lean();
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const session = await getSession();
    const isManager = session?.role === "manager";
    const tokenBookingId = actionToken
      ? await verifyBookingActionToken(actionToken)
      : null;
    const isAuthorized =
      isManager ||
      tokenBookingId === String(booking._id) ||
      isBookingOwnerOrManager(booking, session);

    if (!isAuthorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only managers may redirect confirmation emails to an arbitrary address or override charge amounts.
    const safeRecipientEmail = isManager ? overrideEmail : booking.guest?.email;
    const safeChargeCents = isManager ? amountCents : undefined;

    const result = await notifyClientOfBooking({
      bookingId,
      recipientEmail: safeRecipientEmail,
      kind,
      chargeCents: safeChargeCents,
      force: true,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to deliver email" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Booking confirmation email sent",
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message }, { status: 400 });
    }
    console.error("[Send Booking Email Error]:", err);
    return NextResponse.json(
      { error: "Failed to send confirmation email" },
      { status: 500 },
    );
  }
}
