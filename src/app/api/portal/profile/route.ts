import { NextResponse } from "next/server";
import { z } from "zod";
import { withClientAuth, type SessionPayload, signSession, setSessionCookie } from "@/lib/auth/jwt";
import { connectDb } from "@/lib/db/connect";
import { Client, Booking, StudioCharge } from "@/lib/db/models";

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Full name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").optional(),
  phone: z.string().trim().max(40).optional().default(""),
  countryCode: z.string().trim().max(10).optional().default("+1"),
});

function withValidation<T>(
  schema: z.Schema<T>,
  handler: (req: Request, validatedData: T, session: SessionPayload) => Promise<NextResponse>
) {
  return async (req: Request, session: SessionPayload): Promise<NextResponse> => {
    try {
      const clonedReq = req.clone();
      const body = await clonedReq.json();
      const validatedData = schema.parse(body);
      return handler(req, validatedData, session);
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return NextResponse.json({ error: err.issues[0]?.message || "Validation error" }, { status: 400 });
      }
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
  };
}

async function handleUpdateProfile(
  _req: Request,
  data: z.infer<typeof updateProfileSchema>,
  session: SessionPayload
): Promise<NextResponse> {
  try {
    await connectDb();
    const clientId = session.sub;
    const currentEmail = session.email.toLowerCase().trim();
    const requestedEmail = data.email?.toLowerCase().trim();

    // Prevent unverified email changes (which would allow hijacking bookings under another email).
    if (requestedEmail && requestedEmail !== currentEmail) {
      return NextResponse.json(
        { error: "Email address cannot be changed here. Please contact Mari Esthetics to update your account email." },
        { status: 400 }
      );
    }

    // 1. Update the Client document (name, phone, countryCode only)
    const client = await Client.findByIdAndUpdate(
      clientId,
      {
        $set: {
          name: data.name,
          phone: data.phone,
          countryCode: data.countryCode,
        },
      },
      { returnDocument: "after" }
    );

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // 2. Synchronize contact details across bookings already owned by this client
    await Booking.updateMany(
      {
        $or: [
          { clientId: client._id },
          { "guest.email": currentEmail },
        ],
      },
      {
        $set: {
          clientId: client._id,
          "guest.name": data.name,
          "guest.phone": data.phone,
          "guest.countryCode": data.countryCode,
        },
      }
    );

    // 3. Keep StudioCharge display name in sync for this client's own email
    await StudioCharge.updateMany(
      { clientEmail: currentEmail },
      { $set: { clientName: data.name } }
    );

    // 4. Re-issue JWT session cookie so session reflects new email/name seamlessly
    const token = await signSession({
      sub: String(client._id),
      role: "client",
      email: client.email,
      name: client.name,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      ok: true,
      message: "Profile updated and synchronized across all appointments.",
      client: {
        id: String(client._id),
        name: client.name,
        email: client.email,
        phone: client.phone,
        countryCode: client.countryCode,
      },
    });
  } catch (err: unknown) {
    console.error("[handleUpdateProfile Error]:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export const PUT = withClientAuth(withValidation(updateProfileSchema, handleUpdateProfile));
