import { test } from "node:test";
import assert from "node:assert/strict";
import { findServiceTranslation, getLocalizedService, normalizeServiceKey } from "./serviceTranslations";
import { buildVolumeFaqs } from "@/lib/services/landing/volumePage";
import { VOLUME_COPY } from "@/lib/services/landing/volumeCopy";

const NON_EN = ["es", "tl", "pa", "ar"] as const;

/** Live /api/services names, ids and descriptions as of Dec 9, 2026 (translation fields empty). */
const softSet = {
  _id: "6a6fdccb61dda32cf4b924f1",
  name: "Soft Volume Set (3D-5D)",
  description: "Create a soft, fluffy, and fuller lash look with lightweight multi-dimensional lash extensions.",
  category: "lashes",
  priceCents: 10000,
  depositCents: 2500,
  durationMin: 150,
  nameTranslations: { en: "", es: "", tl: "", pa: "", ar: "" },
  descriptionTranslations: { en: "", es: "", tl: "", pa: "", ar: "" },
};
const softFill = {
  _id: "6a6fe50561dda32cf4b924f6",
  name: "Soft Volume Fill",
  description: "Refresh your volume lash extensions by replacing lashes that have naturally shed. Recommended every 2–3 weeks.",
  category: "lashes",
  priceCents: 7000,
  depositCents: 2500,
  durationMin: 90,
  nameTranslations: { en: "", es: "", tl: "", pa: "", ar: "" },
  descriptionTranslations: { en: "", es: "", tl: "", pa: "", ar: "" },
};
const newVolumeFill = {
  _id: "6b18df6d5908ffde6e0cc827",
  name: "Volume Fill",
  description: "Maintain your beautiful, fluffy volume lashes with a refill!",
  category: "lashes",
  priceCents: 9000,
  depositCents: 2500,
  durationMin: 90,
};
const LIVE_NAMES = [
  "Hybrid Set", "Soft Volume Set (3D-5D)", "Hybrid Fill", "Soft Volume Fill", "Lip Neutralization", "Lip Blush",
  "Hydro Facial", "Anti-aging Facial", "YY Set", "Volume Set 6D-10D", "Lash Removal", "Volume Fill",
  "Basic Facial", "Soft Powder Brows", "Classic Set", "Classic Fill", "Deep Cleansing Facial",
];

test("every live menu name has a translation in every non-English language (by name alone)", () => {
  for (const name of LIVE_NAMES) {
    for (const locale of NON_EN) {
      const t = findServiceTranslation({ name, description: "x" }, locale);
      assert.ok(t, `${name} has no ${locale} translation`);
      assert.ok(t!.name.trim() && t!.description.trim(), `${name} ${locale} is empty`);
      assert.notEqual(t!.description, "x");
    }
  }
});

test("Soft Volume Set and Soft Volume Fill are translated, not shown in English", () => {
  assert.equal(getLocalizedService(softSet, "es").name, "Juego de Volumen Suave (3D-5D)");
  assert.equal(getLocalizedService(softFill, "es").name, "Relleno de Volumen Suave");
  for (const locale of NON_EN) {
    assert.notEqual(getLocalizedService(softSet, locale).name, softSet.name, locale);
    assert.notEqual(getLocalizedService(softFill, locale).name, softFill.name, locale);
  }
});

test("ids win over names: the old 'Volume Fill' id is Soft Volume Fill, the new $90 row is Volume Fill", () => {
  // A row with the Soft Volume Fill id but its old name still gets the Soft Volume Fill translation.
  assert.equal(getLocalizedService({ ...softFill, name: "Volume Fill" }, "es").name, "Relleno de Volumen Suave");
  assert.equal(getLocalizedService(newVolumeFill, "es").name, "Relleno de Volumen");
  // A rename with the same id keeps its translation.
  assert.equal(getLocalizedService({ ...softSet, name: "Soft Volume Set (3D–5D) Deluxe" }, "tl").name, "Soft Volume Lash Set (3D-5D)");
});

test("names match after normalization and old names still work", () => {
  assert.equal(normalizeServiceKey("Soft Volume Set (3D–5D)"), normalizeServiceKey("soft volume set 3D-5D"));
  assert.equal(findServiceTranslation({ name: "soft volume set (3d–5d)", description: "" }, "es")?.name, "Juego de Volumen Suave (3D-5D)");
  assert.equal(findServiceTranslation({ name: "Volume Set (2D-5D)", description: "" }, "es")?.name, "Juego de Volumen Suave (3D-5D)");
  assert.equal(findServiceTranslation({ name: "Hydra Facial", description: "" }, "es")?.name, "Hydro Facial");
});

test("English always shows the live menu text (no stale dictionary description)", () => {
  const en = getLocalizedService(newVolumeFill, "en");
  assert.equal(en.name, "Volume Fill");
  assert.equal(en.description, newVolumeFill.description);
  assert.doesNotMatch(en.description, /replace shed fans/);
  assert.equal(getLocalizedService({ name: "Hydro Facial", description: "HydraFacial is a facial." }, "en").description, "Hydro Facial is a facial.");
});

test("admin translations still win over the dictionary", () => {
  const row = { ...softSet, nameTranslations: { ...softSet.nameTranslations, es: "Volumen Suave" } };
  assert.equal(getLocalizedService(row, "es").name, "Volumen Suave");
});

test("no translation carries a price or duration (those come from the live menu)", () => {
  for (const name of LIVE_NAMES) {
    for (const locale of NON_EN) {
      const t = findServiceTranslation({ name, description: "" }, locale)!;
      assert.doesNotMatch(`${t.name} ${t.description}`, /\$\s?\d|\b\d+\s?(min|minutes|minutos|minuto)\b/i, `${name} ${locale}`);
    }
  }
});

test("volume FAQ is single-language: translated names and fill note in es/tl/pa/ar, live text in en", () => {
  for (const locale of NON_EN) {
    const faqs = buildVolumeFaqs([softSet, softFill], locale);
    const all = faqs.map((f) => `${f.q} ${f.a}`).join(" ");
    assert.doesNotMatch(all, /Refresh your volume lash extensions/, locale);
    assert.doesNotMatch(all, /Soft Volume Fill/, locale);
    const fillFaq = faqs.find((f) => f.q === VOLUME_COPY[locale].fillQ);
    assert.ok(fillFaq, `${locale} fill FAQ missing`);
    assert.ok(fillFaq!.a.startsWith(VOLUME_COPY[locale].fillIntro));
    // Prices and durations are still the live numbers.
    assert.match(all, /\$100/);
    assert.match(all, /\$70/);
  }
  const es = buildVolumeFaqs([softSet, softFill], "es").map((f) => f.a).join(" ");
  assert.match(es, /Relleno de Volumen Suave/);
  assert.match(es, /Juego de Volumen Suave \(3D-5D\)/);
  const en = buildVolumeFaqs([softSet, softFill], "en");
  const enFill = en.find((f) => f.q === VOLUME_COPY.en.fillQ)!;
  assert.match(enFill.a, /Refresh your volume lash extensions/);
  assert.match(en.map((f) => f.a).join(" "), /Soft Volume Fill \$70/);
});

test("a non-English page with no translation for the fill skips the note instead of mixing languages", () => {
  const unknownFill = { ...softFill, _id: "unknown", name: "Brand New Volume Refill" };
  const faqs = buildVolumeFaqs([softSet, unknownFill], "es");
  assert.equal(faqs.find((f) => f.q === VOLUME_COPY.es.fillQ), undefined);
});
