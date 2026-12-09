import { test } from "node:test";
import assert from "node:assert/strict";
import { updateServiceSchema } from "../middlewares/validation.middleware";
import { toServiceUpdate } from "./service.controller";

test("an update without slug/SEO/translations leaves them untouched", () => {
  // Exactly what the admin "active" toggle sends.
  const parsed = updateServiceSchema.parse({
    id: "6a6ec8e36bbb26a316fb202c",
    name: "Soft Powder Brows",
    description: "",
    durationMin: 210,
    priceCents: 25000,
    depositCents: 2500,
    category: "permanentMakeUp",
    sortOrder: 0,
    photos: [],
    active: true,
  });
  const rest: Record<string, unknown> = { ...parsed };
  delete rest.id;
  const update = toServiceUpdate(rest);
  assert.equal("slug" in update, false);
  assert.equal("metaTitle" in update, false);
  assert.equal("keywords" in update, false);
  assert.equal("nameTranslations" in update, false);
  assert.equal(update.durationMin, 210);
});

test("translations are set per language", () => {
  const parsed = updateServiceSchema.parse({ id: "x", nameTranslations: { es: "Cejas en polvo" } });
  const rest: Record<string, unknown> = { ...parsed };
  delete rest.id;
  assert.deepEqual(toServiceUpdate(rest), { "nameTranslations.es": "Cejas en polvo" });
});

test("an explicit slug is still saved", () => {
  const parsed = updateServiceSchema.parse({ id: "x", slug: "soft-powder-brows" });
  const rest: Record<string, unknown> = { ...parsed };
  delete rest.id;
  assert.deepEqual(toServiceUpdate(rest), { slug: "soft-powder-brows" });
});
