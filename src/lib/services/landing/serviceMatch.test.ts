import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesServiceIdentity, normalizeServiceName, pickHeroService } from "./serviceMatch";
import { matchesService } from "./queries";
import { SERVICE_LANDING_PAGES } from "./registry";
import { landingDefinitionForService } from "./resolve";
import { pickVolumePair } from "./volumeMatch";
import type { LandingKey } from "./types";

/** Live /api/services rows as of Dec 9, 2026 (after the overnight menu edit cleared several slugs). */
const LIVE = [
  { _id: "6a6fd62761dda32cf4b924ee", name: "Hybrid Set", slug: "hybrid-set", category: "lashes", priceCents: 9000, durationMin: 135 },
  { _id: "6a6fdccb61dda32cf4b924f1", name: "Soft Volume Set (3D-5D)", slug: "", category: "lashes", priceCents: 10000, durationMin: 150 },
  { _id: "6a6fe23c61dda32cf4b924f2", name: "Hybrid Fill", slug: "", category: "lashes", priceCents: 6000, durationMin: 60 },
  { _id: "6a6fe50561dda32cf4b924f6", name: "Soft Volume Fill", slug: "", category: "lashes", priceCents: 7000, durationMin: 90 },
  { _id: "6a70b05fbb6115f32bac5ad6", name: "Lip Neutralization", slug: "lip-neutralization", category: "permanentMakeUp", priceCents: 20000, durationMin: 120 },
  { _id: "6a735899191b0594eab40f2e", name: "Lip Blush", slug: "lip-blush", category: "permanentMakeUp", priceCents: 25000, durationMin: 120 },
  { _id: "6a735938191b0594eab40f2f", name: "Hydro Facial", slug: "", category: "facials", priceCents: 12000, durationMin: 150 },
  { _id: "6a78d5f781a61e538cb40eb2", name: "Anti-aging Facial", slug: "anti-aging-facial", category: "facials", priceCents: 10000, durationMin: 75 },
  { _id: "6af009f7c5079fd08e16a071", name: "YY Set", slug: "", category: "lashes", priceCents: 9000, durationMin: 150 },
  { _id: "6b13232988824a438def2671", name: "Volume Set 6D-10D", slug: "", category: "lashes", priceCents: 12000, durationMin: 150 },
  { _id: "6b1329f5f6d2bb9a5e3d3d1e", name: "Lash Removal", slug: "", category: "lashes", priceCents: 2500, durationMin: 20 },
  { _id: "6b18df6d5908ffde6e0cc827", name: "Volume Fill", slug: "", category: "lashes", priceCents: 9000, durationMin: 90 },
  { _id: "6a6ec8e36bbb26a316fb201e", name: "Basic Facial", slug: "", category: "facials", priceCents: 7000, durationMin: 60 },
  { _id: "6a6ec8e36bbb26a316fb202c", name: "Soft Powder Brows", slug: "", category: "permanentMakeUp", priceCents: 25000, durationMin: 210 },
  { _id: "6a6ec8e36bbb26a316fb204d", name: "Classic Set", slug: "classic-set", category: "lashes", priceCents: 7000, durationMin: 120 },
  { _id: "6a6ec8e36bbb26a316fb2060", name: "Classic Fill", slug: "fill-service", category: "lashes", priceCents: 4500, durationMin: 90 },
  { _id: "6a6ec8e36bbb26a316fb206a", name: "Deep Cleansing Facial", slug: "deep-cleansing-facial", category: "facials", priceCents: 8000, durationMin: 90 },
];

const def = (key: LandingKey) => SERVICE_LANDING_PAGES.find((d) => d.key === key)!;
const rowsFor = (key: LandingKey, rows = LIVE) =>
  rows.filter((r) => matchesService({ ...r, description: "", depositCents: 0, photos: [] }, def(key).match));

test("every landing page finds at least one live service on the Dec 9 menu", () => {
  for (const d of SERVICE_LANDING_PAGES) {
    assert.ok(rowsFor(d.key).length > 0, `${d.key} matched no live service`);
  }
});

test("powder brows matches by id after its slug was cleared and its duration changed", () => {
  const rows = rowsFor("powder-brows");
  assert.deepEqual(rows.map((r) => r.name), ["Soft Powder Brows"]);
  assert.equal(rows[0].durationMin, 210);
});

test("single-service pages survive a cleared slug, a rename, or a new id", () => {
  const keys: LandingKey[] = ["powder-brows", "lip-blush", "lip-neutralization", "anti-aging-facial", "deep-cleansing-facial"];
  for (const key of keys) {
    const original = rowsFor(key)[0];
    // slug wiped by an admin save
    assert.equal(rowsFor(key, [{ ...original, slug: "" }]).length, 1, `${key}: cleared slug`);
    // renamed in the admin (id unchanged)
    assert.equal(rowsFor(key, [{ ...original, slug: "", name: `${original.name} Deluxe` }]).length, 1, `${key}: renamed`);
    // row re-created (new id), slug empty, same name
    assert.equal(rowsFor(key, [{ ...original, _id: "new-id", slug: "" }]).length, 1, `${key}: re-created`);
  }
});

test("name fallback does not cross categories", () => {
  assert.equal(
    matchesServiceIdentity({ _id: "x", name: "Lip Blush", slug: "", category: "facials" }, { ids: [], slugs: [], names: ["Lip Blush"], category: "permanentMakeUp" }),
    false
  );
  assert.equal(normalizeServiceName("Anti-aging  Facial"), "antiagingfacial");
});

test("hero falls back to the known id when the hero slug is gone", () => {
  const rows = [LIVE[1], LIVE[13]];
  const match = def("powder-brows").match;
  assert.equal(pickHeroService(rows, "soft-powder-brows", match.type === "service" ? match : undefined)!.name, "Soft Powder Brows");
});

test("services list links each service to its own page even with an empty slug", () => {
  const key = (name: string) => landingDefinitionForService(LIVE.find((r) => r.name === name)!)?.key;
  assert.equal(key("Soft Powder Brows"), "powder-brows");
  assert.equal(key("Hydro Facial"), "hydra-facial");
  assert.equal(key("Basic Facial"), "facial-west");
  assert.equal(key("Anti-aging Facial"), "anti-aging-facial");
  assert.equal(landingDefinitionForService({ ...LIVE[7], slug: "" })?.key, "anti-aging-facial");
  assert.equal(landingDefinitionForService({ ...LIVE[16], slug: "" })?.key, "deep-cleansing-facial");
});

test("volume page pairs the Soft Volume Set with the renamed Soft Volume Fill ($70), not the new $90 Volume Fill", () => {
  const pair = pickVolumePair(rowsFor("volume-lashes"));
  assert.equal(pair.set?.name, "Soft Volume Set (3D-5D)");
  assert.equal(pair.fill?.name, "Soft Volume Fill");
  assert.equal(pair.fill?.priceCents, 7000);
});

test("volume pairing keeps the soft tier together even if the known ids disappear", () => {
  const rows = rowsFor("volume-lashes").map((r) => ({ ...r, _id: `x-${r._id}` }));
  // Put the 6D-10D tier first to prove order does not decide the fill.
  rows.sort((a, b) => b.priceCents - a.priceCents);
  const pair = pickVolumePair(rows.filter((r) => r.name !== "Volume Set 6D-10D"));
  assert.equal(pair.set?.name, "Soft Volume Set (3D-5D)");
  assert.equal(pair.fill?.name, "Soft Volume Fill");
});
