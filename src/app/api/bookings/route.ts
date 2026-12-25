import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { addHours, addMinutes, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import { z } from "zod";
import { resolveBookingSource, sourceHasSignal, type StoredSource } from "@/lib/attribution/normalize";
import { FIRST_TOUCH_COOKIE, LAST_TOUCH_COOKIE } from "@/lib/attribution/touch";
import { connectDb } from "@/lib/db/connect";
import { Booking, Client, Coupon, Payment, Service } from "@/lib/db/models";
import { assertSlotFree } from "@/lib/booking/availability";
import { expireStaleHolds, STRIPE_HOLD_MINUTES } from "@/lib/booking/holds";
import { signBookingHoldToken } from "@/lib/booking/holdToken";
import { createEdmontonDate, getEdmontonDateParts } from "@/lib/timezone";
import { applyDiscount } from "@/lib/money";
import { config } from "@/lib/config";
import { AuthError, getSession, requireManager } from "@/lib/auth/jwt";
import { notifyAdminsOfBooking, notifyClientOfBooking } from "@/lib/mailgun/notifications";
import { findOrCreateClientForGuest } from "@/lib/booking/clientResolver";
import { mapCouponDocToRecord, validateCouponForBooking } from "@/lib/couponEligibility";
import { bundlePaymentSummary, fillExpiresAt, resolveBundle } from "@/lib/booking/prepaidFill";
import { claimPrepaidFillCredit, linkRedeemedFill, releaseUnlinkedClaim } from "@/lib/booking/redeemPrepaidFill";

const createSchema = z.object({
	serviceId: z.string().min(1),
	start: z.string().datetime(),
	depositMethod: z.enum(["stripe", "etransfer", "cash", "other"]).optional(),
	status: z.enum(["held", "confirmed", "completed", "cancelled"]).optional(),
	prepaidFill: z.boolean().optional(),
	redeemPrepaidFill: z.boolean().optional(),
	guest: z
		.object({
			name: z.string().min(1),
			email: z.string().email(),
			countryCode: z.string().optional().default("+1"),
			phone: z.string().optional().default(""),
		})
		.optional(),
	couponCode: z.string().optional(),
	referralCode: z.string().optional(),
	notes: z.string().optional(),
	clientId: z.string().optional(),
});

export async function GET(req: Request) {
	try {
		await expireStaleHolds();
		await connectDb();
		const { searchParams } = new URL(req.url);
		const scope = searchParams.get("scope");

		if (scope === "admin") {
			await requireManager();
			const startParam = searchParams.get("start");
			const endParam = searchParams.get("end");

			const query: any = {};
			if (startParam || endParam) {
				query.start = {};
				if (startParam) query.start.$gte = new Date(startParam);
				if (endParam) query.start.$lte = new Date(endParam);
			}

			// ⚡ Bolt Optimization: Use .lean() on read-only admin booking queries to avoid Mongoose document hydration overhead.
			let q = Booking.find(query).populate("serviceId").lean();
			if (startParam || endParam) {
				q = q.sort({ start: 1 });
			} else {
				q = q.sort({ start: -1 }).limit(100);
			}
			const bookings = await q;
			return NextResponse.json({ bookings });
		}

		const session = await getSession();
		if (!session || session.role !== "client") {
			return NextResponse.json({ bookings: [] });
		}

		// ⚡ Bolt Optimization: Use .lean() on read-only client booking list queries to avoid Mongoose document hydration.
		const bookings = await Booking.find({ clientId: session.sub })
			.sort({ start: -1 })
			.populate("serviceId")
			.lean();
		return NextResponse.json({ bookings });
	} catch (err) {
		if (err instanceof AuthError) {
			return NextResponse.json({ error: err.message }, { status: err.status });
		}
		console.error(err);
		return NextResponse.json({ error: "Failed to list bookings" }, { status: 500 });
	}
}

async function readBookingSource(raw: unknown): Promise<StoredSource | null> {
	try {
		if (!raw || typeof raw !== "object" || !("source" in raw) || !raw.source) return null;
		let cookieFirst: string | null = null;
		let cookieLast: string | null = null;
		try {
			const jar = await cookies();
			cookieFirst = jar.get(FIRST_TOUCH_COOKIE)?.value ?? null;
			cookieLast = jar.get(LAST_TOUCH_COOKIE)?.value ?? null;
		} catch {
			// The visit cookies are optional. A booking still goes through.
		}
		const source = resolveBookingSource(raw.source, cookieFirst, cookieLast);
		return sourceHasSignal(source) ? source : null;
	} catch (err) {
		console.error("Attribution skipped", err);
		return null;
	}
}

async function saveClientSourceIfEmpty(clientId: string | null, source: StoredSource | null) {
	if (!clientId || !source) return;
	try {
		await Client.updateOne(
			{
				_id: clientId,
				$or: [
					{ source: { $exists: false } },
					{ source: null },
					{
						"source.channel": { $in: [null, ""] },
						"source.heardAbout": { $in: [null, ""] },
						"source.landingPath": { $in: [null, ""] },
					},
				],
			},
			{ $set: { source } },
		);
	} catch (err) {
		console.error("Client source skipped", err);
	}
}

export async function POST(req: Request) {
	let claimedSourceId: string | null = null;
	try {
		await expireStaleHolds();
		const raw = await req.json();
		const body = createSchema.parse(raw);
		const source = await readBookingSource(raw);
		await connectDb();

		const service = await Service.findById(body.serviceId);
		if (!service || !service.active) {
			return NextResponse.json({ error: "Service not found" }, { status: 404 });
		}

		const start = new Date(body.start);
		const end = new Date(start.getTime() + service.durationMin * 60_000);

		// Assert slot is free. Managers can override/book conflicts if needed, but standard is slot free.
		await assertSlotFree(start, end);

		const session = await getSession();
		const isManager = session?.role === "manager";

		let guest = body.guest ?? null;
		let clientId = isManager ? (body.clientId ?? null) : null;

		if (session?.role === "client") {
			clientId = session.sub;
			if (!guest) {
				guest = {
					name: session.name,
					email: session.email,
					countryCode: "+1",
					phone: "",
				};
			}
		}

		if (isManager && !guest && body.clientId) {
			const client = await Client.findById(body.clientId);
			if (client) {
				guest = {
					name: client.name,
					email: client.email,
					countryCode: client.countryCode || "+1",
					phone: client.phone || "",
				};
				clientId = String(client._id);
			}
		}

		if (!guest) {
			return NextResponse.json({ error: "Guest details are required" }, { status: 400 });
		}

		// Automatically link or create Client document for guest in Clients collection
		const resolvedClient = await findOrCreateClientForGuest(guest);
		if (resolvedClient) {
			clientId = String(resolvedClient._id);
		}

		// Enforce booking limits on clients (1/day, 2/week, 5/month).
		// Only count committed bookings and active e-Transfer holds — never expired,
		// cancelled, or abandoned Stripe checkout holds.
		if (!isManager) {
			const now = new Date();
			const normalizedEmail = guest.email.toLowerCase().trim();
			const identityFilter = clientId
				? { $or: [{ clientId }, { "guest.email": normalizedEmail }] }
				: { "guest.email": normalizedEmail };
			const activeBookingFilter = {
				$or: [
					{ status: { $in: ["confirmed", "completed"] } },
					{ status: "held", depositMethod: "etransfer", holdExpiresAt: { $gt: now } },
				],
			};
			const clientFilter = { $and: [identityFilter, activeBookingFilter] };

			// 1. Same day limit (evaluated in studio Edmonton timezone)
			const { year, month, day } = getEdmontonDateParts(start);
			const dayStart = createEdmontonDate(year, month, day, 0, 0);
			const dayEnd = new Date(createEdmontonDate(year, month, day, 23, 59).getTime() + 59_999);
			const sameDayCount = await Booking.countDocuments({
				...clientFilter,
				start: { $gte: dayStart, $lte: dayEnd }
			});
			if (sameDayCount >= 1) {
				return NextResponse.json(
					{ error: "You already have a booking scheduled for this day." },
					{ status: 400 }
				);
			}

			// 2. Same week limit
			const weekStart = startOfWeek(start);
			const weekEnd = endOfWeek(start);
			const sameWeekCount = await Booking.countDocuments({
				...clientFilter,
				start: { $gte: weekStart, $lte: weekEnd }
			});
			if (sameWeekCount >= 2) {
				return NextResponse.json(
					{ error: "Limit exceeded: Maximum of 2 bookings allowed per week." },
					{ status: 400 }
				);
			}

			// 3. Same month limit
			const monthStart = startOfMonth(start);
			const monthEnd = endOfMonth(start);
			const sameMonthCount = await Booking.countDocuments({
				...clientFilter,
				start: { $gte: monthStart, $lte: monthEnd }
			});
			if (sameMonthCount >= 5) {
				return NextResponse.json(
					{ error: "Limit exceeded: Maximum of 5 bookings allowed per month." },
					{ status: 400 }
				);
			}
		}

		const wantsBundle = body.prepaidFill === true;
		const wantsRedeem = body.redeemPrepaidFill === true;
		if (wantsBundle && wantsRedeem) {
			return NextResponse.json({ error: "Choose the prepaid bundle or redeem a prepaid fill, not both." }, { status: 400 });
		}
		if ((wantsBundle || wantsRedeem) && body.couponCode?.trim()) {
			return NextResponse.json(
				{ error: "The prepaid fill bundle can't be combined with a promo code or gift card." },
				{ status: 400 },
			);
		}

		let priceCents = service.priceCents;
		let discountCents = 0;
		let couponId = null;
		let summaryTotalCents = service.priceCents;
		let prepaidFill: Record<string, unknown> | null = null;

		if (wantsBundle) {
			const menu = await Service.find({ active: true }).select("name category priceCents active").lean();
			const offer = resolveBundle(String(service._id), menu);
			if (!offer) {
				return NextResponse.json({ error: "This set doesn't include a prepaid first fill." }, { status: 400 });
			}
			const amounts = bundlePaymentSummary(offer, false);
			summaryTotalCents = amounts.totalCents;
			discountCents = amounts.discountCents;
			priceCents = offer.bundlePriceCents;
			prepaidFill = {
				role: "bundle",
				fillServiceId: offer.fillId,
				fillServiceName: offer.fillName,
				setPriceCents: offer.setPriceCents,
				fillPriceCents: offer.fillPriceCents,
				listTotalCents: offer.listTotalCents,
				discountCents: offer.discountCents,
				bundlePriceCents: offer.bundlePriceCents,
				expiresAt: fillExpiresAt(start),
				status: "pending",
			};
		} else if (wantsRedeem) {
			const claimed = await claimPrepaidFillCredit({
				fillServiceId: String(service._id),
				fillStart: start,
				guestEmail: guest.email,
				clientId,
			});
			if (!claimed?.prepaidFill) {
				return NextResponse.json(
					{ error: "No prepaid fill is available for this visit. Book the matching fill within 2 weeks of your paid set." },
					{ status: 400 },
				);
			}
			claimedSourceId = String(claimed._id);
			const sourceFill = claimed.prepaidFill;
			summaryTotalCents = service.priceCents;
			discountCents = service.priceCents;
			priceCents = 0;
			prepaidFill = {
				role: "redemption",
				fillServiceId: service._id,
				fillServiceName: service.name,
				setPriceCents: sourceFill.setPriceCents,
				fillPriceCents: service.priceCents,
				listTotalCents: sourceFill.listTotalCents,
				discountCents: sourceFill.discountCents,
				bundlePriceCents: sourceFill.bundlePriceCents,
				expiresAt: sourceFill.expiresAt,
				status: "redeemed",
				redeemedAt: new Date(),
				sourceBookingId: claimed._id,
			};
		} else if (body.couponCode) {
			const cleanCode = body.couponCode.toUpperCase().trim();

			// 1. Try finding a Discount Coupon
			const coupon = await Coupon.findOne({
				code: cleanCode,
				active: true,
			});

			if (coupon) {
				const couponRecord = mapCouponDocToRecord(coupon.toObject());
				const eligibilityError = await validateCouponForBooking(couponRecord, {
					serviceId: String(service._id),
					serviceCategory: String(service.category || ""),
					guestEmail: guest?.email || body.guest?.email,
				});
				if (eligibilityError) {
					return NextResponse.json({ error: eligibilityError }, { status: 400 });
				}

				const discounted = applyDiscount(priceCents, coupon.type, coupon.value);
				discountCents = priceCents - discounted;
				priceCents = discounted;
				couponId = coupon._id;

				// Increment redemption count
				coupon.redemptionCount = (coupon.redemptionCount || 0) + 1;
				await coupon.save();
			} else {
				// 2. Try finding a Digital Gift Card
				const { GiftCard } = await import("@/lib/db/models/GiftCard");
				const giftCard = await GiftCard.findOne({
					code: cleanCode,
					active: true,
				});

				if (
					giftCard &&
					(!giftCard.expiryDate || new Date(giftCard.expiryDate) > new Date()) &&
					giftCard.remainingBalanceCents > 0
				) {
					const availableCents = giftCard.remainingBalanceCents;
					discountCents = Math.min(availableCents, priceCents);
					priceCents = priceCents - discountCents;

					// Deduct from gift card balance
					giftCard.remainingBalanceCents = Math.max(0, giftCard.remainingBalanceCents - discountCents);
					await giftCard.save();
				}
			}
		}

		const depositCents = wantsBundle ? priceCents : Math.min(service.depositCents, priceCents);
		const isFullyCovered = priceCents === 0;

		if (!isManager && !isFullyCovered && !body.depositMethod) {
			return NextResponse.json({ error: "Deposit method is required" }, { status: 400 });
		}

		if (!isManager && !isFullyCovered && body.depositMethod !== "stripe" && body.depositMethod !== "etransfer") {
			return NextResponse.json({ error: "Invalid deposit method" }, { status: 400 });
		}

		const depositMethod = isFullyCovered
			? (isManager ? (body.depositMethod ?? "other") : "other")
			: (body.depositMethod ?? (isManager ? "cash" : "etransfer"));
		const isStripe = depositMethod === "stripe";

		// Only managers can manually force confirmed/completed status; non-managers only
		// get instant confirmation when the treatment is 100% covered ($0 net price).
		const managerForcedStatus = isManager ? body.status : undefined;
		const isConfirmed =
			isFullyCovered ||
			managerForcedStatus === "confirmed" ||
			managerForcedStatus === "completed";
		const status = isConfirmed ? "confirmed" : (managerForcedStatus ?? "held");

		const paidCents = isConfirmed ? depositCents : 0;
		const balanceDueCents = priceCents - paidCents;

		let holdExpiresAt: Date | null = null;
		if (status === "held") {
			holdExpiresAt =
				depositMethod === "etransfer"
					? addHours(new Date(), config.holdExpiryHours)
					: addMinutes(new Date(), STRIPE_HOLD_MINUTES);
		}

		if (prepaidFill?.role === "bundle") {
			prepaidFill.status = isConfirmed ? "available" : "pending";
		}

		const booking = await Booking.create({
			clientId,
			guest,
			serviceId: service._id,
			start,
			end,
			status,
			holdExpiresAt,
			depositMethod,
			couponId,
			referralCode: body.referralCode ?? "",
			notes: body.notes ?? "",
			paymentSummary: {
				totalCents: summaryTotalCents,
				depositCents,
				paidCents,
				tipCents: 0,
				discountCents,
				balanceDueCents,
			},
			...(prepaidFill ? { prepaidFill } : {}),
			...(source ? { source } : {}),
		});

		if (claimedSourceId) {
			try {
				await linkRedeemedFill(claimedSourceId, booking._id);
			} catch (linkErr) {
				await Booking.deleteOne({ _id: booking._id });
				await releaseUnlinkedClaim(claimedSourceId);
				claimedSourceId = null;
				throw linkErr;
			}
		}

		await saveClientSourceIfEmpty(clientId, source);

		if (isConfirmed && depositCents > 0) {
			await Payment.create({
				bookingId: booking._id,
				kind: "deposit",
				method: depositMethod,
				amountCents: depositCents,
				status: "succeeded",
				note: wantsBundle
					? `Prepaid set + first fill bundle, recorded by ${session?.name || "manager"}`
					: `Manual booking created by manager ${session?.name || ""}`,
			});
		} else if (status === "held" && depositMethod === "etransfer") {
			await Payment.create({
				bookingId: booking._id,
				kind: "deposit",
				method: "etransfer",
				amountCents: depositCents,
				status: "pending",
				note: wantsBundle ? "Awaiting Interac e-Transfer for the prepaid set + fill bundle" : "Awaiting Interac e-Transfer proof",
			});
		}

		// Trigger asynchronous admin notification email with .ics calendar file
		void notifyAdminsOfBooking({
			bookingId: String(booking._id),
			eventType: isConfirmed ? "deposit_paid" : "deposit_initiated",
		});

		// Trigger asynchronous client confirmation / hold email with .ics calendar file
		// For Stripe deposits, confirmation email is dispatched once checkout session payment succeeds
		if (isConfirmed || booking.depositMethod === "etransfer") {
			void notifyClientOfBooking({
				bookingId: String(booking._id),
				kind: "deposit",
				chargeCents: depositCents,
			});
		}

		const holdToken =
			status === "held" && (isStripe || depositMethod === "etransfer")
				? await signBookingHoldToken(String(booking._id))
				: undefined;

		return NextResponse.json({
			booking,
			...(holdToken ? { holdToken } : {}),
			next: isConfirmed
				? {
						action: "none",
						message: wantsRedeem
							? "Your prepaid fill is booked. Nothing is due today."
							: isFullyCovered
								? "Booking fully covered by gift certificate and confirmed!"
								: "Booking confirmed successfully",
					}
				: isStripe
					? { action: "pay_stripe_deposit" }
					: {
							action: "upload_etransfer_proof",
							holdExpiresAt: booking.holdExpiresAt,
							message: wantsBundle
								? "Send Interac e-Transfer for the full prepaid bundle, then upload proof. Your slot is held for 2 hours."
								: "Send Interac e-Transfer for the deposit, then upload proof. Your slot is held for 2 hours.",
						},
		});
	} catch (err) {
		if (claimedSourceId) {
			await releaseUnlinkedClaim(claimedSourceId).catch((releaseErr) => console.error(releaseErr));
		}
		if (err instanceof z.ZodError) {
			return NextResponse.json({ error: err.issues[0]?.message }, { status: 400 });
		}
		console.error(err);
		return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to create booking" }, { status: 400 });
	}
}
