import { applyDiscount, formatCad } from "@/lib/money";

/**
 * Set → fill pairs by service id.
 * Names in the comments are the live menu labels on Dec 10, 2026. They are not used for matching:
 * a previous bug paired the wrong volume fill after a rename because the code read names and slugs.
 * Prices always come from the live service documents, never from this table.
 * A set that is not listed here (for example YY Set, which has no fill) is not eligible.
 * If Marinelle recreates a service, its new id has to be added here before the bundle is offered.
 */
export const SET_FILL_PAIRS = [
  { setId: "6a6ec8e36bbb26a316fb204d", fillId: "6a6ec8e36bbb26a316fb2060" }, // Classic Set → Classic Fill
  { setId: "6a6fd62761dda32cf4b924ee", fillId: "6a6fe23c61dda32cf4b924f2" }, // Hybrid Set → Hybrid Fill
  { setId: "6a6fdccb61dda32cf4b924f1", fillId: "6a6fe50561dda32cf4b924f6" }, // Soft Volume Set (3D-5D) → Soft Volume Fill
  { setId: "6b13232988824a438def2671", fillId: "6b18df6d5908ffde6e0cc827" }, // Volume Set 6D-10D → Volume Fill
] as const;

export const PREPAID_FILL_PERCENT = 20;
/** Fills are every 1–2 weeks, so the prepaid fill must be used within 14 days of the set. */
export const PREPAID_FILL_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

const fillIdBySetId = new Map<string, string>(SET_FILL_PAIRS.map((pair) => [pair.setId, pair.fillId]));
const setIdByFillId = new Map<string, string>(SET_FILL_PAIRS.map((pair) => [pair.fillId, pair.setId]));

export type MenuService = {
  _id?: unknown;
  name?: string;
  category?: string;
  priceCents?: number;
  active?: boolean;
};

export type BundleQuote = {
  setId: string;
  fillId: string;
  setName: string;
  fillName: string;
  setPriceCents: number;
  fillPriceCents: number;
  listTotalCents: number;
  discountCents: number;
  bundlePriceCents: number;
  savingsCents: number;
  percent: number;
};

export type PrepaidFillStatus = "pending" | "available" | "redeemed" | "forfeited" | "void";
export type PrepaidFillDisplayState = PrepaidFillStatus | "expired";

export type CreditView = {
  status: PrepaidFillStatus;
  fillServiceId: string;
  setStart: Date;
  expiresAt: Date;
  guestEmail?: string;
  clientId?: string | null;
  fillServiceName?: string;
  setServiceName?: string;
};

export type RedeemDecision =
  | { ok: true }
  | {
      ok: false;
      reason:
        | "pending"
        | "redeemed"
        | "forfeited"
        | "void"
        | "before_set"
        | "after_expiry"
        | "wrong_service"
        | "wrong_client";
    };

export type CreditClassification = {
  state: "none" | "applies" | "outside_window" | "pending_payment";
  reason?: "before_set" | "after_expiry";
  expiresAt?: string;
  setStart?: string;
  fillServiceName?: string;
  setServiceName?: string;
};

function serviceId(row: MenuService): string {
  return String(row._id ?? "");
}

function isLiveLash(row: MenuService | undefined): row is MenuService {
  if (!row) return false;
  if (row.active === false) return false;
  if (row.category !== "lashes") return false;
  return Number.isInteger(row.priceCents) && (row.priceCents as number) > 0;
}

export function fillIdForSet(setId: string): string | null {
  return fillIdBySetId.get(setId) ?? null;
}

export function isMappedFillService(serviceIdValue: string): boolean {
  return setIdByFillId.has(serviceIdValue);
}

export function isMappedSetService(serviceIdValue: string): boolean {
  return fillIdBySetId.has(serviceIdValue);
}

/** 20% off the combined live prices. Rounding matches applyDiscount. */
export function quotePrepaidBundle(setPriceCents: number, fillPriceCents: number): Omit<BundleQuote, "setId" | "fillId" | "setName" | "fillName"> {
  const listTotalCents = setPriceCents + fillPriceCents;
  const bundlePriceCents = applyDiscount(listTotalCents, "percent", PREPAID_FILL_PERCENT);
  const discountCents = listTotalCents - bundlePriceCents;
  return {
    setPriceCents,
    fillPriceCents,
    listTotalCents,
    discountCents,
    bundlePriceCents,
    savingsCents: discountCents,
    percent: PREPAID_FILL_PERCENT,
  };
}

/**
 * The amount collected when the set is booked. It replaces the service deposit:
 * the client pays the whole discounted bundle now, and the studio balance is $0.
 */
export function bundlePaymentSummary(quote: Pick<BundleQuote, "listTotalCents" | "discountCents" | "bundlePriceCents">, paid: boolean) {
  return {
    totalCents: quote.listTotalCents,
    depositCents: quote.bundlePriceCents,
    paidCents: paid ? quote.bundlePriceCents : 0,
    tipCents: 0,
    discountCents: quote.discountCents,
    balanceDueCents: paid ? 0 : quote.bundlePriceCents,
  };
}

/** The later fill visit is covered. Nothing is charged again. */
export function redeemedFillPaymentSummary(fillPriceCents: number) {
  return {
    totalCents: fillPriceCents,
    depositCents: 0,
    paidCents: 0,
    tipCents: 0,
    discountCents: fillPriceCents,
    balanceDueCents: 0,
  };
}

export function resolveBundle(setId: string, services: MenuService[]): BundleQuote | null {
  const fillId = fillIdForSet(setId);
  if (!fillId) return null;
  const set = services.find((row) => serviceId(row) === setId);
  const fill = services.find((row) => serviceId(row) === fillId);
  if (!isLiveLash(set) || !isLiveLash(fill)) return null;
  const prices = quotePrepaidBundle(set.priceCents as number, fill.priceCents as number);
  return {
    setId,
    fillId,
    setName: set.name || "Lash set",
    fillName: fill.name || "Lash fill",
    ...prices,
  };
}

export function eligibleBundles(services: MenuService[]): BundleQuote[] {
  return SET_FILL_PAIRS.map((pair) => resolveBundle(pair.setId, services)).filter((quote): quote is BundleQuote => Boolean(quote));
}

export function fillExpiresAt(setStart: Date): Date {
  return new Date(setStart.getTime() + PREPAID_FILL_WINDOW_MS);
}

export function prepaidFillDisplayState(
  status: PrepaidFillStatus | string | undefined,
  expiresAt: Date | string | null | undefined,
  now: Date = new Date(),
): PrepaidFillDisplayState | null {
  if (status !== "pending" && status !== "available" && status !== "redeemed" && status !== "forfeited" && status !== "void") return null;
  if (status === "available" && expiresAt && new Date(expiresAt).getTime() < now.getTime()) return "expired";
  return status;
}

function sameOwner(credit: CreditView, guestEmail: string, clientId?: string | null): boolean {
  const email = guestEmail.trim().toLowerCase();
  const creditEmail = (credit.guestEmail || "").trim().toLowerCase();
  if (email && creditEmail && email === creditEmail) return true;
  return Boolean(clientId && credit.clientId && String(clientId) === String(credit.clientId));
}

export function evaluateRedemption(
  credit: CreditView,
  request: { fillServiceId: string; fillStart: Date; guestEmail: string; clientId?: string | null },
): RedeemDecision {
  if (!sameOwner(credit, request.guestEmail, request.clientId)) return { ok: false, reason: "wrong_client" };
  if (String(credit.fillServiceId) !== String(request.fillServiceId)) return { ok: false, reason: "wrong_service" };
  if (credit.status === "pending") return { ok: false, reason: "pending" };
  if (credit.status === "redeemed") return { ok: false, reason: "redeemed" };
  if (credit.status === "forfeited") return { ok: false, reason: "forfeited" };
  if (credit.status === "void") return { ok: false, reason: "void" };
  if (request.fillStart.getTime() <= credit.setStart.getTime()) return { ok: false, reason: "before_set" };
  if (request.fillStart.getTime() > credit.expiresAt.getTime()) return { ok: false, reason: "after_expiry" };
  return { ok: true };
}

export function classifyPrepaidCredits(
  credits: CreditView[],
  request: { fillServiceId: string; fillStart: Date; guestEmail: string; clientId?: string | null },
): CreditClassification {
  const considered = credits.filter(
    (credit) => sameOwner(credit, request.guestEmail, request.clientId) && String(credit.fillServiceId) === String(request.fillServiceId),
  );
  const applicable = considered
    .filter((credit) => evaluateRedemption(credit, request).ok)
    .sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime());
  if (applicable[0]) {
    return {
      state: "applies",
      expiresAt: applicable[0].expiresAt.toISOString(),
      setStart: applicable[0].setStart.toISOString(),
      fillServiceName: applicable[0].fillServiceName,
      setServiceName: applicable[0].setServiceName,
    };
  }

  const outside = considered
    .map((credit) => ({ credit, decision: evaluateRedemption(credit, request) }))
    .filter((item) => !item.decision.ok && (item.decision.reason === "before_set" || item.decision.reason === "after_expiry"));
  if (outside[0]) {
    const soonest = [...outside].sort((a, b) => a.credit.expiresAt.getTime() - b.credit.expiresAt.getTime())[0];
    const decision = soonest.decision as { ok: false; reason: "before_set" | "after_expiry" };
    return {
      state: "outside_window",
      reason: decision.reason,
      expiresAt: soonest.credit.expiresAt.toISOString(),
      setStart: soonest.credit.setStart.toISOString(),
      fillServiceName: soonest.credit.fillServiceName,
      setServiceName: soonest.credit.setServiceName,
    };
  }

  if (considered.some((credit) => credit.status === "pending")) {
    const pending = considered.find((credit) => credit.status === "pending")!;
    return {
      state: "pending_payment",
      expiresAt: pending.expiresAt.toISOString(),
      setStart: pending.setStart.toISOString(),
      fillServiceName: pending.fillServiceName,
      setServiceName: pending.setServiceName,
    };
  }

  return { state: "none" };
}

export function prepaidFillEmailLines(
  input: {
    role: "bundle" | "redemption";
    fillServiceName: string;
    expiresAt: Date | null;
    savingsCents: number;
    bundlePriceCents: number;
    state: PrepaidFillDisplayState | null;
  } | null,
  formatWhen: (date: Date) => string,
): string[] {
  if (!input) return [];
  if (input.role === "redemption") {
    return [
      "This visit is your prepaid first fill.",
      "You already paid for it with your set. Nothing is due today.",
      "The prepaid amount is non-refundable. Cancelling this fill forfeits the credit, and it cannot be booked again.",
    ];
  }
  const when = input.expiresAt ? formatWhen(input.expiresAt) : "2 weeks after your set";
  const lines = [
    `Prepaid first fill: ${input.fillServiceName}.`,
    `You save ${formatCad(input.savingsCents)} (20% off the set and fill). Paid today: ${formatCad(input.bundlePriceCents)}.`,
    `Use this fill by ${when}, within 2 weeks of your set.`,
    "This bundle is non-refundable. Cancelling the fill, or not showing up for the set or the fill, forfeits it.",
  ];
  if (input.state === "pending") lines.push("The prepaid fill is reserved once this payment is confirmed.");
  else if (input.state === "redeemed") lines.push("This prepaid fill has been redeemed.");
  else if (input.state === "forfeited") lines.push("This prepaid fill was forfeited and cannot be booked again.");
  else if (input.state === "available") lines.push("Book the fill before it expires. You will not be charged again.");
  else if (input.state === "expired") lines.push("This prepaid fill has expired.");
  else if (input.state === "void") lines.push("This prepaid fill was voided with the set. Nothing is refunded.");
  return lines;
}

type StatusCarrier = {
  status?: string;
  prepaidFill?: { role?: string; status?: string } | null;
  markModified?: (path: string) => void;
};

/** When the set booking is paid, the fill credit becomes usable. Cancellation voids an unused credit. */
export function syncPrepaidFillWithBookingStatus(booking: StatusCarrier): boolean {
  const fill = booking.prepaidFill;
  if (!fill || fill.role !== "bundle") return false;
  if ((booking.status === "confirmed" || booking.status === "completed") && fill.status === "pending") {
    fill.status = "available";
    booking.markModified?.("prepaidFill");
    return true;
  }
  if ((booking.status === "cancelled" || booking.status === "expired") && (fill.status === "pending" || fill.status === "available")) {
    fill.status = "void";
    booking.markModified?.("prepaidFill");
    return true;
  }
  return false;
}
