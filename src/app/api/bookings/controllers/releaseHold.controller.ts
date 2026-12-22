import { NextResponse } from "next/server";
import { verifyBookingHoldToken } from "@/lib/booking/holdToken";
import { releaseHeldBooking } from "@/lib/booking/holds";
import type { ReleaseHoldInput } from "../middlewares/validation.middleware";

export async function releaseHoldController(
  _req: Request,
  data: ReleaseHoldInput,
): Promise<NextResponse> {
  try {
    const bookingId = await verifyBookingHoldToken(data.holdToken);
    if (!bookingId) {
      return NextResponse.json({ error: "Invalid or expired hold token" }, { status: 400 });
    }

    const result = await releaseHeldBooking(bookingId);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[Release Hold Error]:", err);
    return NextResponse.json({ error: "Failed to release hold" }, { status: 500 });
  }
}
