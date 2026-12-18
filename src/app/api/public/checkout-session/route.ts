import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db/connect";
import { StripePaymentLink } from "@/lib/db/models/StripePaymentLink";
import { getStripe } from "@/lib/payments/stripe";
import { Booking, Payment } from "@/lib/db/models";
import { notifyAdminsOfBooking, notifyClientOfBooking } from "@/lib/mailgun/notifications";
import { syncPrepaidFillWithBookingStatus } from "@/lib/booking/prepaidFill";
import { getSession } from "@/lib/auth/jwt";
import {
	isBookingOwnerOrManager,
	signBookingActionToken,
	verifyBookingActionToken,
} from "@/lib/booking/bookingActionToken";
import "@/lib/db/models/Service";

export const dynamic = "force-dynamic";

function normalizePaymentKind(kind: string | undefined | null): string {
	if (!kind || kind === "adjustment") return kind === "adjustment" ? "custom" : "";
	return kind;
}

function adminEventForKind(kind: string): "deposit_paid" | "balance_paid" | "payment_paid" {
	if (kind === "balance") return "balance_paid";
	if (kind === "deposit") return "deposit_paid";
	return "payment_paid";
}

/**
 * Sync booking status and paid balance when a Stripe checkout session is completed.
 */
async function syncBookingOnPaidSession(bookingId: string, amountPaid: number, kind: string): Promise<any> {
	const currentBooking = await Booking.findById(bookingId);
	if (!currentBooking) return null;

	let updated = false;

	// Confirm held status if necessary
	if (currentBooking.status === "held") {
		currentBooking.status = "confirmed";
		currentBooking.holdExpiresAt = null;
		updated = true;
	}

	if (syncPrepaidFillWithBookingStatus(currentBooking)) {
		updated = true;
	}

	const summary = currentBooking.paymentSummary ?? {
		totalCents: 0,
		depositCents: 0,
		paidCents: 0,
		tipCents: 0,
		discountCents: 0,
		balanceDueCents: 0,
	};

	// Recalculate total paid from all succeeded payments for this booking
	const succeededPayments = await Payment.find({
		bookingId: currentBooking._id,
		status: "succeeded",
	});
	const nonTipSucceededCents = succeededPayments
		.filter((p) => p.kind !== "tip")
		.reduce((sum, p) => sum + (p.amountCents || 0), 0);
	const tipSucceededCents = succeededPayments
		.filter((p) => p.kind === "tip")
		.reduce((sum, p) => sum + (p.amountCents || 0), 0);

	const netServicePrice = Math.max(0, (summary.totalCents ?? 0) - (summary.discountCents ?? 0));
	const totalAllCents = succeededPayments.reduce((sum, p) => sum + (p.amountCents || 0), 0);
	const impliedTipCents = Math.max(0, totalAllCents - netServicePrice);

	const newTipCents = Math.max(summary.tipCents ?? 0, tipSucceededCents, impliedTipCents);
	const rawPaidCents = Math.max(summary.paidCents ?? 0, nonTipSucceededCents, kind === "tip" ? 0 : amountPaid);
	const newPaidCents = netServicePrice > 0 ? Math.min(netServicePrice, rawPaidCents) : rawPaidCents;
	const newBalanceDueCents = Math.max(0, netServicePrice - newPaidCents);

	if (
		summary.paidCents !== newPaidCents ||
		summary.tipCents !== newTipCents ||
		summary.balanceDueCents !== newBalanceDueCents
	) {
		summary.paidCents = newPaidCents;
		summary.tipCents = newTipCents;
		summary.balanceDueCents = newBalanceDueCents;
		currentBooking.paymentSummary = summary;
		updated = true;
	}

	if (updated) {
		await currentBooking.save();

		void notifyAdminsOfBooking({
			bookingId: String(currentBooking._id),
			eventType: adminEventForKind(kind),
			chargeCents: amountPaid,
		});

		void notifyClientOfBooking({
			bookingId: String(currentBooking._id),
			kind: (kind as any) || "deposit",
			chargeCents: amountPaid,
		});
	}

	return Booking.findById(bookingId).populate("serviceId").lean();
}

/**
 * Helper sub-function to auto-sync StripePaymentLink, Payment record, and Booking models when a Checkout session is paid.
 */
async function syncPaidCheckoutSession(params: {
	sessionId: string;
	session: any;
	link: any;
	paymentRecord: any;
	booking: any;
}): Promise<{ link: any; paymentRecord: any; booking: any }> {
	const { sessionId, session, link, paymentRecord, booking } = params;
	let updatedLink = link;
	let updatedPaymentRecord = paymentRecord;
	let updatedBooking = booking;

	// 1. Sync StripePaymentLink if present
	if (updatedLink && updatedLink.status !== "paid") {
		await StripePaymentLink.findOneAndUpdate({ stripeSessionId: sessionId }, { $set: { status: "paid", paidAt: new Date() } });
		updatedLink = { ...updatedLink, status: "paid" };
	}

	// 2. Sync Payment record if present
	if (updatedPaymentRecord && updatedPaymentRecord.status !== "succeeded") {
		await Payment.findByIdAndUpdate(updatedPaymentRecord._id, {
			$set: { status: "succeeded" },
		});
		updatedPaymentRecord = { ...updatedPaymentRecord, status: "succeeded" };
	}

	// 3. Sync Booking status and paymentSummary if present via side function
	if (updatedBooking) {
		const amountPaid = session?.amount_total || updatedPaymentRecord?.amountCents || updatedLink?.amountCents || 0;
		const kind =
			normalizePaymentKind(updatedLink?.kind) ||
			normalizePaymentKind(updatedPaymentRecord?.kind) ||
			normalizePaymentKind(session?.metadata?.kind) ||
			"deposit";
		const syncedBooking = await syncBookingOnPaidSession(updatedBooking._id, amountPaid, kind);
		if (syncedBooking) {
			updatedBooking = syncedBooking;
		}
	}

	return { link: updatedLink, paymentRecord: updatedPaymentRecord, booking: updatedBooking };
}

export async function GET(req: Request) {
	try {
		const { searchParams } = new URL(req.url);
		const sessionId = searchParams.get("session_id");
		const bookingIdParam = searchParams.get("bookingId");
		const paymentIdParam = searchParams.get("paymentId");
		const tokenParam = searchParams.get("token");

		await connectDb();

		const stripe = getStripe();
		let session: any = null;
		if (sessionId) {
			try {
				session = await stripe.checkout.sessions.retrieve(sessionId);
			} catch (err: any) {
				console.error("[Stripe Session Retrieve Error]:", err.message);
			}
		}

		// 1. Try finding by StripePaymentLink first
		let link = sessionId
			? await StripePaymentLink.findOne({ stripeSessionId: sessionId })
					.populate({
						path: "bookingId",
						populate: { path: "serviceId" },
					})
					.lean()
			: null;

		// 2. Resolve Booking / Payment strictly from verified Stripe session or authorized token/session.
		// Never combine an untrusted query bookingId with a paid Stripe session whose metadata lacks bookingId.
		let booking: any = null;
		let paymentRecord: any = null;

		if (sessionId) {
			if (!session && !link) {
				return NextResponse.json({ error: "Invalid or unknown checkout session" }, { status: 404 });
			}
			const verifiedBookingId = link?.bookingId?._id || link?.bookingId || session?.metadata?.bookingId || null;
			const verifiedPaymentId = session?.metadata?.paymentId || null;

			if (verifiedBookingId) {
				booking = await Booking.findById(verifiedBookingId).populate("serviceId").lean();
			}
			if (verifiedPaymentId) {
				paymentRecord = await Payment.findById(verifiedPaymentId).lean();
			} else {
				paymentRecord = await Payment.findOne({ stripeCheckoutSessionId: sessionId }).lean();
			}
		} else {
			// Without a Stripe session_id, require a signed booking action token or authenticated owner/manager session.
			const tokenBookingId = tokenParam ? await verifyBookingActionToken(tokenParam) : null;
			const authSession = await getSession();

			const requestedBookingId = tokenBookingId || bookingIdParam;
			if (requestedBookingId) {
				booking = await Booking.findById(requestedBookingId).populate("serviceId").lean();
			}
			if (paymentIdParam) {
				paymentRecord = await Payment.findById(paymentIdParam).lean();
				if (!booking && paymentRecord?.bookingId) {
					booking = await Booking.findById(paymentRecord.bookingId).populate("serviceId").lean();
				}
			}

			if (!booking) {
				return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
			}

			const authorized =
				tokenBookingId === String(booking._id) || isBookingOwnerOrManager(booking, authSession);
			if (!authorized) {
				return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
			}
		}

		// If session is paid, auto-sync database states via side sub-function
		if (session && session.payment_status === "paid") {
			const synced = await syncPaidCheckoutSession({
				sessionId: sessionId!,
				session,
				link,
				paymentRecord,
				booking,
			});
			link = synced.link;
			paymentRecord = synced.paymentRecord;
			booking = synced.booking;
		}

		// Retrieve payment method details
		let paymentMethodDetails = "Stripe / Card";
		if (session?.payment_intent) {
			try {
				const paymentIntent = await stripe.paymentIntents.retrieve(String(session.payment_intent));
				if (paymentIntent.payment_method) {
					const method = await stripe.paymentMethods.retrieve(String(paymentIntent.payment_method));
					if (method.card) {
						paymentMethodDetails = `${method.card.brand.toUpperCase()} ···· ${method.card.last4}`;
					}
				}
			} catch (e) {
				// ignore
			}
		} else if (booking?.depositMethod === "etransfer") {
			paymentMethodDetails = "Interac e-Transfer";
		}

		const serviceObj = booking?.serviceId;
		const kind =
			normalizePaymentKind(link?.kind) ||
			normalizePaymentKind(paymentRecord?.kind) ||
			normalizePaymentKind(session?.metadata?.kind) ||
			"deposit";
		const amountCents =
			session?.amount_total ||
			paymentRecord?.amountCents ||
			link?.amountCents ||
			(kind === "deposit" ? booking?.paymentSummary?.depositCents : 0) ||
			0;
		const serviceName = serviceObj?.name as string | undefined;
		const prepaid = booking?.prepaidFill?.role === "bundle" || booking?.prepaidFill?.role === "redemption" ? booking.prepaidFill : null;
		const description =
			link?.description ||
			(prepaid?.role === "bundle"
				? `${serviceName || "Lash set"} + ${prepaid.fillServiceName || "first fill"} — paid in full`
				: prepaid?.role === "redemption"
					? `${serviceName || "Lash fill"} — prepaid fill`
					: kind === "balance"
				? serviceName
					? `${serviceName} — Remaining Balance`
					: "Remaining Balance"
				: kind === "tip"
					? serviceName
						? `${serviceName} — Tip`
						: "Tip"
					: kind === "custom"
						? serviceName
							? `${serviceName} — Payment`
							: "Payment"
						: serviceName
							? `${serviceName} — Reservation Deposit`
							: "Esthetics Treatment Deposit");

		const actionToken = booking?._id
			? await signBookingActionToken(String(booking._id))
			: null;

		return NextResponse.json({
			actionToken,
			paymentStatus: session?.payment_status || paymentRecord?.status || (booking?.status === "confirmed" ? "paid" : "pending"),
			sessionStatus: session?.status || "complete",
			paymentMethod: paymentMethodDetails,
			receipt: {
				id: String(link?._id || paymentRecord?._id || booking?._id || "RECEIPT"),
				amountCents,
				description,
				kind,
				clientEmail: link?.clientEmail || booking?.guest?.email || session?.customer_details?.email || "",
				createdAt: link?.createdAt
					? new Date(link.createdAt).toISOString()
					: paymentRecord?.createdAt
						? new Date(paymentRecord.createdAt).toISOString()
						: new Date().toISOString(),
				bookingDate: booking?.start ? new Date(booking.start).toISOString() : null,
				bookingServiceName: serviceObj?.name || null,
			},
			booking: booking
				? {
						id: String(booking._id),
						start: booking.start ? new Date(booking.start).toISOString() : null,
						end: booking.end ? new Date(booking.end).toISOString() : null,
						status: booking.status,
						allowLateReschedule: Boolean(booking.allowLateReschedule),
						guestName: booking.guest?.name || "",
						guestEmail: booking.guest?.email || "",
						guestPhone: booking.guest?.phone || "",
						serviceName: serviceObj?.name || "",
						durationMin: serviceObj?.durationMin || 60,
						totalCents: booking.paymentSummary?.totalCents || serviceObj?.priceCents || 0,
						depositCents: booking.paymentSummary?.depositCents || 0,
						paidCents: booking.paymentSummary?.paidCents || 0,
						balanceDueCents: booking.paymentSummary?.balanceDueCents || 0,
						prepaidFill: prepaid
							? {
									role: prepaid.role,
									fillServiceId: prepaid.fillServiceId ? String(prepaid.fillServiceId) : "",
									fillServiceName: prepaid.fillServiceName || "",
									status: prepaid.status || "",
									expiresAt: prepaid.expiresAt ? new Date(prepaid.expiresAt).toISOString() : null,
									bundlePriceCents: prepaid.bundlePriceCents || 0,
									savingsCents: prepaid.discountCents || 0,
								}
							: null,
					}
				: null,
			provider: {
				name: "Marinelle Trevino",
				businessName: "Mari Esthetics",
				address: "1211 Gillespie Crescent NW, Edmonton, AB",
				email: "mari@mariesthetics.ca",
				phone: "+1 7809133081",
			},
		});
	} catch (err: any) {
		console.error("Failed to load checkout session details", err);
		return NextResponse.json({ error: err.message || "Failed to retrieve payment receipt details" }, { status: 500 });
	}
}
