import { format } from "date-fns";
import { prepaidFillDisplayState, type PrepaidFillStatus } from "@/lib/booking/prepaidFill";

export type PrepaidFillView = {
  role?: "bundle" | "redemption" | string;
  fillServiceId?: string;
  fillServiceName?: string;
  status?: string;
  expiresAt?: string | Date | null;
  bundlePriceCents?: number;
  savingsCents?: number;
  discountCents?: number;
};

const LABEL: Record<string, string> = {
  pending: "Prepaid fill · awaiting payment",
  available: "Prepaid fill · not redeemed",
  redeemed: "Prepaid fill · redeemed",
  forfeited: "Prepaid fill · forfeited",
  expired: "Prepaid fill · expired",
  void: "Prepaid fill · voided, no refund",
};

export function PrepaidFillStatus({
  fill,
  bookHref,
}: {
  fill?: PrepaidFillView | null;
  bookHref?: string;
}) {
  if (!fill || (fill.role !== "bundle" && fill.role !== "redemption")) return null;
  const state =
    fill.role === "redemption"
      ? "redeemed"
      : prepaidFillDisplayState(fill.status as PrepaidFillStatus, fill.expiresAt) || fill.status || "pending";
  const expires = fill.expiresAt ? format(new Date(fill.expiresAt), "MMM d, yyyy") : null;
  const tone =
    state === "available"
      ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
      : state === "redeemed"
        ? "border-[#c8a86b]/40 bg-[#c8a86b]/10 text-[var(--ink)]"
        : state === "pending"
          ? "border-amber-600/30 bg-amber-500/10 text-amber-900 dark:text-amber-200"
          : "border-[var(--border-color)] bg-black/5 text-[var(--ink-soft)]";

  return (
    <div className={`rounded-2xl border p-4 text-left ${tone}`}>
      <p className="text-[10px] font-bold uppercase tracking-wider">{fill.role === "redemption" ? "Redeemed prepaid fill" : LABEL[state] || "Prepaid fill"}</p>
      {fill.fillServiceName ? <p className="mt-1 text-sm font-semibold">{fill.fillServiceName}</p> : null}
      {fill.role === "bundle" && expires ? (
        <p className="mt-1 text-xs">
          {state === "redeemed"
            ? "Redeemed."
            : state === "forfeited"
              ? "The fill was cancelled or missed. This credit cannot be booked again, and nothing is refunded."
              : state === "void"
                ? "The set was cancelled or the hold expired. The unused credit is void, and nothing is refunded."
                : state === "expired"
                  ? `Expired ${expires}. Nothing is refunded.`
                  : `Use by ${expires} (2 weeks from the set). Non-refundable.`}
        </p>
      ) : null}
      {fill.role === "redemption" ? <p className="mt-1 text-xs">Covered by a prepaid set + fill. Nothing else is due for this visit.</p> : null}
      {bookHref && state === "available" ? (
        <a href={bookHref} className="mt-2 inline-block text-xs font-semibold underline">
          Book this fill
        </a>
      ) : null}
    </div>
  );
}
