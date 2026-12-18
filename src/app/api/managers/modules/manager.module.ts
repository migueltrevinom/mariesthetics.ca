import bcrypt from "bcryptjs";
import { addMinutes } from "date-fns";
import { connectDb } from "@/lib/db/connect";
import { config } from "@/lib/config";
import {
  checkOtpRequestRateLimit,
  generateOtpCode,
} from "@/lib/auth/otp";
import Manager from "../models/manager.model";
import Otp from "../models/otp.model";
import { sendEmail } from "@/lib/mailgun";

export async function requestManagerOtp(email: string) {
  await connectDb();

  const normalizedEmail = email.trim().toLowerCase();

  const rateLimit = await checkOtpRequestRateLimit(normalizedEmail, "manager_login");
  if (!rateLimit.allowed) {
    throw new Error(rateLimit.error);
  }

  // 1. Verify manager exists and is active
  const manager = await Manager.findOne({ email: normalizedEmail, active: true });
  if (!manager) {
    throw new Error("No active manager account found for this email");
  }

  // 2. Generate cryptographically random 6-digit code
  const code = generateOtpCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = addMinutes(new Date(), config.otpExpiryMinutes);

  // 3. Invalidate prior unconsumed manager OTPs before saving the new code
  await Otp.updateMany(
    { target: normalizedEmail, purpose: "manager_login", consumedAt: null },
    { $set: { consumedAt: new Date() } },
  );

  await Otp.create({
    target: normalizedEmail,
    channel: "email",
    purpose: "manager_login",
    codeHash,
    expiresAt,
  });

  // 4. Send email using the EJS Mailgun service
  const emailResult = await sendEmail({
    to: normalizedEmail,
    subject: "Mari Esthetics Portal - Authentication Code",
    templateName: "otp",
    data: {
      name: manager.name,
      code,
      expiryMinutes: config.otpExpiryMinutes,
    },
  });

  if (!emailResult.success) {
    throw new Error(`Failed to send verification email: ${emailResult.error}`);
  }

  return {
    success: true,
    expiresAt,
  };
}

export async function verifyManagerOtp(email: string, code: string) {
  await connectDb();

  const normalizedEmail = email.trim().toLowerCase();

  // 1. Find the latest valid OTP
  const otp = await Otp.findOne({
    target: normalizedEmail,
    purpose: "manager_login",
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!otp) {
    return { ok: false as const, error: "Invalid or expired verification code" };
  }

  // 2. Atomically increment attempts before verifying hash to prevent concurrent races
  const claimed = await Otp.findOneAndUpdate(
    { _id: otp._id, consumedAt: null, attempts: { $lt: 5 } },
    { $inc: { attempts: 1 } },
    { returnDocument: "after" },
  );

  if (!claimed) {
    return { ok: false as const, error: "Too many failed attempts. Please request a new code." };
  }

  // 3. Validate code
  const isMatch = await bcrypt.compare(code.trim(), claimed.codeHash);
  if (!isMatch) {
    return { ok: false as const, error: "Invalid or expired verification code" };
  }

  // 4. Atomically consume code
  const consumed = await Otp.findOneAndUpdate(
    { _id: claimed._id, consumedAt: null },
    { $set: { consumedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!consumed) {
    return { ok: false as const, error: "Invalid or expired verification code" };
  }

  // 5. Load the Manager info
  const manager = await Manager.findOne({ email: normalizedEmail, active: true });
  if (!manager) {
    return { ok: false as const, error: "Manager account was deactivated or not found" };
  }

  return {
    ok: true as const,
    manager: {
      id: String(manager._id),
      email: manager.email,
      name: manager.name,
      role: manager.role,
    },
  };
}
