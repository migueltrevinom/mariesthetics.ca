import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db/connect";
import { Booking } from "@/lib/db/models";
import { getSession } from "@/lib/auth/jwt";
import { classifyPrepaidCredits, type CreditView } from "@/lib/booking/prepaidFill";

const querySchema = z.object({
  email: z.string().email(),
  serviceId: z.string().min(1),
  start: z.string().datetime(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse({
      email: searchParams.get("email") || "",
      serviceId: searchParams.get("serviceId") || "",
      start: searchParams.get("start") || "",
    });
    if (!parsed.success) {
      return NextResponse.json({ state: "none" });
    }

    await connectDb();
    const session = await getSession().catch(() => null);
    const clientId = session?.role === "client" ? session.sub : null;
    const email = parsed.data.email.toLowerCase();

    const owner: Record<string, unknown>[] = [{ "guest.email": email }];
    if (clientId) owner.push({ clientId });

    const rows = await Booking.find({
      "prepaidFill.role": "bundle",
      "prepaidFill.fillServiceId": parsed.data.serviceId,
      "prepaidFill.status": { $in: ["pending", "available"] },
      status: { $in: ["held", "confirmed", "completed"] },
      $or: owner,
    })
      .select("start guest.email clientId prepaidFill status")
      .lean();

    const credits: CreditView[] = rows.flatMap((row) => {
      const fill = row.prepaidFill;
      if (!fill?.expiresAt || !fill.fillServiceId || !row.start) return [];
      if (fill.status !== "pending" && fill.status !== "available" && fill.status !== "redeemed" && fill.status !== "void") {
        return [];
      }
      return [
        {
          status: fill.status,
          fillServiceId: String(fill.fillServiceId),
          setStart: new Date(row.start),
          expiresAt: new Date(fill.expiresAt),
          guestEmail: row.guest?.email || "",
          clientId: row.clientId ? String(row.clientId) : null,
          fillServiceName: fill.fillServiceName || "",
        },
      ];
    });

    const result = classifyPrepaidCredits(credits, {
      fillServiceId: parsed.data.serviceId,
      fillStart: new Date(parsed.data.start),
      guestEmail: email,
      clientId,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ state: "none" });
  }
}
