import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SET_FILL_PAIRS,
  bundlePaymentSummary,
  classifyPrepaidCredits,
  eligibleBundles,
  evaluateRedemption,
  fillExpiresAt,
  prepaidFillDisplayState,
  prepaidFillEmailLines,
  quotePrepaidBundle,
  redeemedFillPaymentSummary,
  resolveBundle,
  syncPrepaidFillWithBookingStatus,
  type CreditView,
  type MenuService,
} from "./prepaidFill";

const CLASSIC_SET = "6a6ec8e36bbb26a316fb204d";
const CLASSIC_FILL = "6a6ec8e36bbb26a316fb2060";
const HYBRID_SET = "6a6fd62761dda32cf4b924ee";
const HYBRID_FILL = "6a6fe23c61dda32cf4b924f2";
const SOFT_SET = "6a6fdccb61dda32cf4b924f1";
const SOFT_FILL = "6a6fe50561dda32cf4b924f6";
const VOLUME_SET = "6b13232988824a438def2671";
const VOLUME_FILL = "6b18df6d5908ffde6e0cc827";
const YY_SET = "6af009f7c5079fd08e16a071";

/** Live /api/services lashes on Dec 10, 2026. Prices are the inputs; the bundle math must not hardcode them. */
const LIVE: MenuService[] = [
  { _id: HYBRID_SET, name: "Hybrid Set", category: "lashes", priceCents: 9000, active: true },
  { _id: SOFT_SET, name: "Soft Volume Set (3D-5D)", category: "lashes", priceCents: 10000, active: true },
  { _id: HYBRID_FILL, name: "Hybrid Fill", category: "lashes", priceCents: 6000, active: true },
  { _id: SOFT_FILL, name: "Soft Volume Fill", category: "lashes", priceCents: 7000, active: true },
  { _id: YY_SET, name: "YY Set", category: "lashes", priceCents: 9000, active: true },
  { _id: VOLUME_SET, name: "Volume Set 6D-10D", category: "lashes", priceCents: 12000, active: true },
  { _id: "6b1329f5f6d2bb9a5e3d3d1e", name: "Lash Removal", category: "lashes", priceCents: 2500, active: true },
  { _id: VOLUME_FILL, name: "Volume Fill", category: "lashes", priceCents: 9000, active: true },
  { _id: CLASSIC_SET, name: "Classic Set", category: "lashes", priceCents: 7000, active: true },
  { _id: CLASSIC_FILL, name: "Classic Fill", category: "lashes", priceCents: 4500, active: true },
];

const day = 24 * 60 * 60 * 1000;

function credit(overrides: Partial<CreditView> = {}): CreditView {
  const setStart = overrides.setStart ?? new Date("2026-06-01T17:00:00.000Z");
  return {
    status: "available",
    fillServiceId: SOFT_FILL,
    setStart,
    expiresAt: overrides.expiresAt ?? fillExpiresAt(setStart),
    guestEmail: "ada@example.com",
    clientId: "client-1",
    fillServiceName: "Soft Volume Fill",
    setServiceName: "Soft Volume Set (3D-5D)",
    ...overrides,
  };
}

test("bundle price is 20% off the live combined price", () => {
  const soft = quotePrepaidBundle(10000, 7000);
  assert.equal(soft.listTotalCents, 17000);
  assert.equal(soft.savingsCents, 3400);
  assert.equal(soft.bundlePriceCents, 13600);

  const volume = quotePrepaidBundle(12000, 9000);
  assert.equal(volume.listTotalCents, 21000);
  assert.equal(volume.savingsCents, 4200);
  assert.equal(volume.bundlePriceCents, 16800);

  const classic = quotePrepaidBundle(7000, 4500);
  assert.equal(classic.listTotalCents, 11500);
  assert.equal(classic.bundlePriceCents, 9200);
  assert.equal(classic.savingsCents, 2300);

  const hybrid = quotePrepaidBundle(9000, 6000);
  assert.equal(hybrid.bundlePriceCents, 12000);

  // Odd cents still round the same way as other percent discounts.
  const odd = quotePrepaidBundle(10001, 1);
  assert.equal(odd.listTotalCents, 10002);
  assert.equal(odd.bundlePriceCents, 8002);
  assert.equal(odd.savingsCents, 2000);
});

test("upfront charge is the full bundle, and the studio balance is zero once it is paid", () => {
  const quote = quotePrepaidBundle(10000, 7000);
  const unpaid = bundlePaymentSummary(quote, false);
  assert.equal(unpaid.depositCents, 13600);
  assert.equal(unpaid.paidCents, 0);
  assert.equal(unpaid.balanceDueCents, 13600);
  assert.equal(unpaid.totalCents, 17000);
  assert.equal(unpaid.discountCents, 3400);
  assert.notEqual(unpaid.depositCents, 2500);

  const paid = bundlePaymentSummary(quote, true);
  assert.equal(paid.paidCents, 13600);
  assert.equal(paid.balanceDueCents, 0);
  assert.equal(paid.tipCents, 0);

  const redeemed = redeemedFillPaymentSummary(7000);
  assert.equal(redeemed.depositCents, 0);
  assert.equal(redeemed.paidCents, 0);
  assert.equal(redeemed.balanceDueCents, 0);
  assert.equal(redeemed.totalCents - redeemed.discountCents, 0);
});

test("every live lash set with a mapped fill is eligible, and prices come from those rows", () => {
  const offers = eligibleBundles(LIVE);
  assert.deepEqual(
    offers.map((offer) => [offer.setName, offer.fillName, offer.bundlePriceCents]),
    [
      ["Classic Set", "Classic Fill", 9200],
      ["Hybrid Set", "Hybrid Fill", 12000],
      ["Soft Volume Set (3D-5D)", "Soft Volume Fill", 13600],
      ["Volume Set 6D-10D", "Volume Fill", 16800],
    ],
  );
  assert.equal(resolveBundle(YY_SET, LIVE), null);
  assert.equal(resolveBundle("6b1329f5f6d2bb9a5e3d3d1e", LIVE), null);
  assert.equal(SET_FILL_PAIRS.length, 4);
});

test("pairing follows service ids when names are swapped or renamed", () => {
  const renamed: MenuService[] = [
    { _id: SOFT_SET, name: "Fluffy Set Deluxe", category: "lashes", priceCents: 10000, active: true },
    { _id: SOFT_FILL, name: "Maintenance", category: "lashes", priceCents: 7000, active: true },
    { _id: VOLUME_SET, name: "Soft Volume Set (3D-5D)", category: "lashes", priceCents: 12000, active: true },
    { _id: VOLUME_FILL, name: "Soft Volume Fill", category: "lashes", priceCents: 9000, active: true },
  ];
  const soft = resolveBundle(SOFT_SET, renamed);
  assert.equal(soft?.fillId, SOFT_FILL);
  assert.equal(soft?.bundlePriceCents, 13600);
  const volume = resolveBundle(VOLUME_SET, renamed);
  assert.equal(volume?.fillId, VOLUME_FILL);
  assert.equal(volume?.fillName, "Soft Volume Fill");
  assert.equal(volume?.bundlePriceCents, 16800);
});

test("a pair is ineligible when the fill is missing, inactive, unpriced, or not a lash service", () => {
  assert.equal(resolveBundle(SOFT_SET, LIVE.filter((row) => row._id !== SOFT_FILL)), null);
  const inactive = LIVE.map((row) => (row._id === SOFT_FILL ? { ...row, active: false } : row));
  assert.equal(resolveBundle(SOFT_SET, inactive), null);
  const free = LIVE.map((row) => (row._id === CLASSIC_FILL ? { ...row, priceCents: 0 } : row));
  assert.equal(resolveBundle(CLASSIC_SET, free), null);
  const moved = LIVE.map((row) => (row._id === HYBRID_SET ? { ...row, category: "facials" } : row));
  assert.equal(resolveBundle(HYBRID_SET, moved), null);
});

test("the prepaid fill expires 14 days after the set and is not usable before it", () => {
  const setStart = new Date("2026-06-01T17:00:00.000Z");
  const expires = fillExpiresAt(setStart);
  assert.equal(expires.toISOString(), "2026-06-15T17:00:00.000Z");
  assert.equal(expires.getTime() - setStart.getTime(), 14 * day);

  const base = credit({ setStart, expiresAt: expires });
  const atExpiry = evaluateRedemption(base, {
    fillServiceId: SOFT_FILL,
    fillStart: expires,
    guestEmail: "Ada@Example.com",
  });
  assert.equal(atExpiry.ok, true);

  const after = evaluateRedemption(base, {
    fillServiceId: SOFT_FILL,
    fillStart: new Date(expires.getTime() + 60_000),
    guestEmail: "ada@example.com",
  });
  assert.deepEqual(after, { ok: false, reason: "after_expiry" });

  const before = evaluateRedemption(base, {
    fillServiceId: SOFT_FILL,
    fillStart: setStart,
    guestEmail: "ada@example.com",
  });
  assert.deepEqual(before, { ok: false, reason: "before_set" });

  assert.equal(prepaidFillDisplayState("available", expires, new Date(expires.getTime() - 1)), "available");
  assert.equal(prepaidFillDisplayState("available", expires, new Date(expires.getTime() + 1)), "expired");
  assert.equal(prepaidFillDisplayState("redeemed", expires, new Date(expires.getTime() + day)), "redeemed");
});

test("redemption requires an available credit for this client and this fill", () => {
  const setStart = new Date("2026-06-01T17:00:00.000Z");
  const fillStart = new Date("2026-06-10T17:00:00.000Z");
  const request = { fillServiceId: SOFT_FILL, fillStart, guestEmail: "ada@example.com", clientId: "client-1" };
  assert.equal(evaluateRedemption(credit({ setStart }), request).ok, true);

  assert.deepEqual(evaluateRedemption(credit({ setStart, status: "pending" }), request), { ok: false, reason: "pending" });
  assert.deepEqual(evaluateRedemption(credit({ setStart, status: "redeemed" }), request), { ok: false, reason: "redeemed" });
  assert.deepEqual(evaluateRedemption(credit({ setStart, status: "void" }), request), { ok: false, reason: "void" });
  assert.deepEqual(evaluateRedemption(credit({ setStart, status: "forfeited" }), request), { ok: false, reason: "forfeited" });
  assert.deepEqual(evaluateRedemption(credit({ setStart, fillServiceId: VOLUME_FILL }), request), { ok: false, reason: "wrong_service" });
  assert.deepEqual(
    evaluateRedemption(credit({ setStart, guestEmail: "other@example.com", clientId: "client-2" }), request),
    { ok: false, reason: "wrong_client" },
  );
  assert.equal(
    evaluateRedemption(credit({ setStart, guestEmail: "other@example.com", clientId: "client-1" }), request).ok,
    true,
  );
});

test("classification prefers a usable credit, then explains a missed window, then a pending payment", () => {
  const setStart = new Date("2026-06-01T17:00:00.000Z");
  const fillStart = new Date("2026-06-08T17:00:00.000Z");
  const request = { fillServiceId: SOFT_FILL, fillStart, guestEmail: "ada@example.com", clientId: "client-1" };
  const open = credit({ setStart });
  const later = credit({ setStart: new Date("2026-06-03T17:00:00.000Z"), clientId: "client-9", guestEmail: "ada@example.com" });
  const picked = classifyPrepaidCredits([later, open], request);
  assert.equal(picked.state, "applies");
  assert.equal(picked.expiresAt, fillExpiresAt(setStart).toISOString());

  const tooLate = classifyPrepaidCredits([open], { ...request, fillStart: new Date("2026-07-01T17:00:00.000Z") });
  assert.equal(tooLate.state, "outside_window");
  assert.equal(tooLate.reason, "after_expiry");

  const tooSoon = classifyPrepaidCredits([open], { ...request, fillStart: new Date("2026-05-20T17:00:00.000Z") });
  assert.equal(tooSoon.state, "outside_window");
  assert.equal(tooSoon.reason, "before_set");

  const pending = classifyPrepaidCredits([credit({ setStart, status: "pending" })], request);
  assert.equal(pending.state, "pending_payment");

  const stranger = classifyPrepaidCredits([open], { ...request, guestEmail: "nope@example.com", clientId: "nope" });
  assert.equal(stranger.state, "none");

  const used = classifyPrepaidCredits([credit({ setStart, status: "redeemed" })], request);
  assert.equal(used.state, "none");

  const forfeited = classifyPrepaidCredits([credit({ setStart, status: "forfeited" })], request);
  assert.equal(forfeited.state, "none");
});

test("confirmation copy names the fill, the savings, and the two-week expiry", () => {
  const expiresAt = new Date("2026-06-15T17:00:00.000Z");
  const lines = prepaidFillEmailLines(
    {
      role: "bundle",
      fillServiceName: "Soft Volume Fill",
      expiresAt,
      savingsCents: 3400,
      bundlePriceCents: 13600,
      state: "available",
    },
    (date) => date.toISOString(),
  );
  assert.match(lines.join("\n"), /Soft Volume Fill/);
  assert.match(lines.join("\n"), /\$34\.00/);
  assert.match(lines.join("\n"), /\$136\.00/);
  assert.match(lines.join("\n"), /2026-06-15T17:00:00.000Z/);
  assert.match(lines.join("\n"), /within 2 weeks/);
  assert.match(lines.join("\n"), /non-refundable/i);
  assert.match(lines.join("\n"), /forfeits it/);
  assert.match(lines.join("\n"), /will not be charged again/);

  const redeemed = prepaidFillEmailLines(
    {
      role: "redemption",
      fillServiceName: "Volume Fill",
      expiresAt,
      savingsCents: 4200,
      bundlePriceCents: 16800,
      state: "redeemed",
    },
    () => "",
  );
  assert.match(redeemed.join(" "), /Nothing is due today/);
  assert.match(redeemed.join(" "), /forfeits the credit/);
  assert.match(redeemed.join(" "), /cannot be booked again/);
});

test("paying the set unlocks the credit, and cancelling an unused credit voids it", () => {
  const pending: {
    status: string;
    prepaidFill: { role: string; status: string };
    marked: string;
    markModified: (path: string) => void;
  } = {
    status: "confirmed",
    prepaidFill: { role: "bundle", status: "pending" },
    marked: "",
    markModified(path) {
      this.marked = path;
    },
  };
  syncPrepaidFillWithBookingStatus(pending);
  assert.equal(pending.prepaidFill.status, "available");
  assert.equal(pending.marked, "prepaidFill");

  const open = { status: "cancelled", prepaidFill: { role: "bundle", status: "available" } };
  syncPrepaidFillWithBookingStatus(open);
  assert.equal(open.prepaidFill.status, "void");

  const used = { status: "cancelled", prepaidFill: { role: "bundle", status: "redeemed" } };
  syncPrepaidFillWithBookingStatus(used);
  assert.equal(used.prepaidFill.status, "redeemed");

  const fillVisit = { status: "cancelled", prepaidFill: { role: "redemption", status: "redeemed" } };
  syncPrepaidFillWithBookingStatus(fillVisit);
  assert.equal(fillVisit.prepaidFill.status, "redeemed");

  const lost = { status: "cancelled", prepaidFill: { role: "bundle", status: "forfeited" } };
  syncPrepaidFillWithBookingStatus(lost);
  assert.equal(lost.prepaidFill.status, "forfeited");
});
