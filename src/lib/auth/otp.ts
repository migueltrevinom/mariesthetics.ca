import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { addMinutes } from "date-fns";
import { connectDb } from "@/lib/db/connect";
import { Otp, Client, Booking } from "@/lib/db/models";
import { findOrCreateClientForGuest } from "@/lib/booking/clientResolver";
import { config } from "@/lib/config";
import { emailOtpProvider } from "./providers/email";
import { smsOtpProvider } from "./providers/sms";
import type { OtpChannel } from "./providers/types";

export type OtpPurpose = "client_login" | "manager_login" | "link_account";

export const OTP_COOLDOWN_MS = 45 * 1000; // 45 seconds between codes
export const OTP_WINDOW_MS = 15 * 60 * 1000; // 15-minute sliding window
export const OTP_MAX_PER_WINDOW = 5;

export function generateOtpCode(): string {
  return String(crypto.randomInt(100_000, 1_000_000));
}

function getProvider(channel: OtpChannel) {
  return channel === "sms" ? smsOtpProvider : emailOtpProvider;
}

export async function checkOtpRequestRateLimit(target: string, purpose: OtpPurpose) {
  const now = new Date();
  const cooldownSince = new Date(now.getTime() - OTP_COOLDOWN_MS);
  const windowSince = new Date(now.getTime() - OTP_WINDOW_MS);

  const [recent, windowCount] = await Promise.all([
    Otp.findOne({ target, purpose, createdAt: { $gte: cooldownSince } })
      .select("createdAt")
      .lean(),
    Otp.countDocuments({ target, purpose, createdAt: { $gte: windowSince } }),
  ]);

  if (recent) {
    return {
      allowed: false as const,
      error: "Please wait a moment before requesting another verification code.",
    };
  }
  if (windowCount >= OTP_MAX_PER_WINDOW) {
    return {
      allowed: false as const,
      error: "Too many verification code requests. Please try again in 15 minutes.",
    };
  }
  return { allowed: true as const };
}

/**
 * Request an OTP for a client.
 * Stores the encrypted OTP code in the Otp collection with a strict 10-minute expiry.
 */
export async function requestClientOtp(email: string) {
  await connectDb();
  const normalizedEmail = email.trim().toLowerCase();

  const rateLimit = await checkOtpRequestRateLimit(normalizedEmail, "client_login");
  if (!rateLimit.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: rateLimit.error,
    };
  }

  // 1. Locate client in Client collection
  let client = await Client.findOne({ email: normalizedEmail });

  // 2. If client document doesn't exist yet, check if they have past bookings as guest
  if (!client) {
    const existingBooking = await Booking.findOne({ "guest.email": normalizedEmail }).sort({ createdAt: -1 });
    if (existingBooking && existingBooking.guest) {
      client = await findOrCreateClientForGuest(existingBooking.guest);
    }
  }

  if (!client) {
    return {
      ok: false as const,
      status: 404,
      error: "No account found with this email. Please book an appointment first to access your client portal.",
    };
  }

  // 3. Generate cryptographically random 6-digit code and bcrypt hash
  const code = generateOtpCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // 4. Invalidate prior unconsumed codes and store new encrypted OTP
  await Otp.updateMany(
    { target: normalizedEmail, purpose: "client_login", consumedAt: null },
    { $set: { consumedAt: new Date() } }
  );

  await Otp.create({
    target: normalizedEmail,
    channel: "email",
    purpose: "client_login",
    codeHash,
    expiresAt,
  });

  // Also update Client document for schema compatibility
  try {
    client.otp = {
      codeHash,
      expiresAt,
      attempts: 0,
    };
    await client.save();
  } catch (err) {
    console.warn("[requestClientOtp] Could not update client.otp subdoc, using Otp collection:", err);
  }

  // 5. Send code via email
  await emailOtpProvider.send({
    target: normalizedEmail,
    code,
    purpose: "client_login",
  });

  return {
    ok: true as const,
    channel: "email" as const,
    expiresAt,
  };
}

/**
 * Verify client OTP against the encrypted codeHash stored in Otp collection or Client model.
 * Uses atomic attempt increments to prevent concurrent brute-force races.
 */
export async function verifyClientOtp(email: string, code: string) {
  await connectDb();
  const normalizedEmail = email.trim().toLowerCase();
  const client = await Client.findOne({ email: normalizedEmail });

  if (!client) {
    return { ok: false as const, status: 400, error: "Invalid or expired verification code." };
  }

  // 1. Check Otp collection
  const otpRecord = await Otp.findOne({
    target: normalizedEmail,
    purpose: "client_login",
    consumedAt: null,
  }).sort({ createdAt: -1 });

  if (otpRecord) {
    if (new Date() > new Date(otpRecord.expiresAt)) {
      return {
        ok: false as const,
        status: 400,
        error: "Verification code has expired (valid for 10 minutes). Please request a new code.",
      };
    }

    // Atomically reserve an attempt slot before checking the hash
    const claimed = await Otp.findOneAndUpdate(
      { _id: otpRecord._id, consumedAt: null, attempts: { $lt: 5 } },
      { $inc: { attempts: 1 } },
      { returnDocument: "after" }
    );
    if (!claimed) {
      return {
        ok: false as const,
        status: 400,
        error: "Too many failed attempts. Please request a new code.",
      };
    }

    const match = await bcrypt.compare(code.trim(), claimed.codeHash);
    if (!match) {
      return {
        ok: false as const,
        status: 400,
        error: "Invalid verification code. Please check your email and try again.",
      };
    }

    // Atomically consume OTP (prevents double-use in concurrent requests)
    const consumed = await Otp.findOneAndUpdate(
      { _id: claimed._id, consumedAt: null },
      { $set: { consumedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!consumed) {
      return {
        ok: false as const,
        status: 400,
        error: "Verification code has already been used. Please request a new code.",
      };
    }

    // Clear client.otp if present
    if (client.otp) {
      client.otp = undefined;
      await client.save().catch(() => {});
    }

    // Ensure all past bookings for this email link to this clientId
    await Booking.updateMany(
      { "guest.email": normalizedEmail, $or: [{ clientId: null }, { clientId: { $exists: false } }] },
      { $set: { clientId: client._id } }
    );

    return { ok: true as const, client };
  }

  // 2. Fallback to client.otp if present
  if (client.otp && client.otp.codeHash && client.otp.expiresAt) {
    if (new Date() > new Date(client.otp.expiresAt)) {
      client.otp = undefined;
      await client.save().catch(() => {});
      return {
        ok: false as const,
        status: 400,
        error: "Verification code has expired (valid for 10 minutes). Please request a new code.",
      };
    }

    if (client.otp.attempts >= 5) {
      return {
        ok: false as const,
        status: 400,
        error: "Too many failed attempts. Please request a new code.",
      };
    }

    const match = await bcrypt.compare(code.trim(), client.otp.codeHash);
    if (!match) {
      await Client.updateOne(
        { _id: client._id, "otp.attempts": { $lt: 5 } },
        { $inc: { "otp.attempts": 1 } }
      );
      return {
        ok: false as const,
        status: 400,
        error: "Invalid verification code. Please check your email and try again.",
      };
    }

    client.otp = undefined;
    await client.save().catch(() => {});

    await Booking.updateMany(
      { "guest.email": normalizedEmail, $or: [{ clientId: null }, { clientId: { $exists: false } }] },
      { $set: { clientId: client._id } }
    );

    return { ok: true as const, client };
  }

  return {
    ok: false as const,
    status: 400,
    error: "No verification code requested or it has already been used. Please request a new code.",
  };
}

export async function requestOtp(input: {
  target: string;
  purpose: OtpPurpose;
  channel?: OtpChannel;
}) {
  await connectDb();
  const target = input.target.trim().toLowerCase();

  const rateLimit = await checkOtpRequestRateLimit(target, input.purpose);
  if (!rateLimit.allowed) {
    throw new Error(rateLimit.error);
  }

  const channel = input.channel ?? config.otpDefaultChannel;
  const provider = getProvider(channel);
  const code = generateOtpCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = addMinutes(new Date(), config.otpExpiryMinutes);

  // Invalidate prior unconsumed codes for this target and purpose
  await Otp.updateMany(
    { target, purpose: input.purpose, consumedAt: null },
    { $set: { consumedAt: new Date() } }
  );

  await Otp.create({
    target,
    channel,
    purpose: input.purpose,
    codeHash,
    expiresAt,
  });

  await provider.send({ target, code, purpose: input.purpose });

  return {
    ok: true as const,
    channel,
    expiresAt,
  };
}

export async function verifyOtp(input: {
  target: string;
  code: string;
  purpose: OtpPurpose;
}) {
  await connectDb();
  const target = input.target.trim().toLowerCase();

  const otp = await Otp.findOne({
    target,
    purpose: input.purpose,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!otp) {
    return { ok: false as const, error: "Invalid or expired code" };
  }

  const claimed = await Otp.findOneAndUpdate(
    { _id: otp._id, consumedAt: null, attempts: { $lt: 5 } },
    { $inc: { attempts: 1 } },
    { returnDocument: "after" }
  );

  if (!claimed) {
    return { ok: false as const, error: "Too many attempts" };
  }

  const match = await bcrypt.compare(input.code.trim(), claimed.codeHash);
  if (!match) {
    return { ok: false as const, error: "Invalid or expired code" };
  }

  const consumed = await Otp.findOneAndUpdate(
    { _id: claimed._id, consumedAt: null },
    { $set: { consumedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!consumed) {
    return { ok: false as const, error: "Invalid or expired code" };
  }

  return { ok: true as const };
}
