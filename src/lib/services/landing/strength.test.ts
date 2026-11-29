import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isPrunedBlog } from "@/lib/blog/prune";
import { VOLUME_COST_POST, VOLUME_FEATURED_POSTS, VOLUME_PARKA_POST } from "./volumePosts";
import { getStrength, strengthGuideLinks } from "./strength";
import type { LandingKey } from "./types";

const KEYS = ["powder-brows", "facial-west", "hydra-facial", "volume-lashes"] as const satisfies readonly LandingKey[];
const LOCALES = ["en", "es", "tl", "pa", "ar"] as const;
const ADDRESS = {
  en: "address shared at booking",
  es: "La dirección se comparte al reservar",
  tl: "Ibinibigay ang address pag nag-book",
  pa: "ਪਤਾ ਬੁਕਿੰਗ ਵੇਲੇ ਦੱਸਿਆ ਜਾਂਦਾ ਹੈ",
  ar: "العنوان يُشارك عند الحجز",
};

describe("strengthened service pages", () => {
  it("gives each page who, process, healing, and FAQ without prices or a street address", () => {
    for (const key of KEYS) {
      for (const locale of LOCALES) {
        const copy = getStrength(key, locale);
        assert.ok(copy, key);
        assert.ok(copy.who.length >= 2, `${key} ${locale} who`);
        assert.ok(copy.process.length >= 3, `${key} ${locale} process`);
        assert.ok(copy.healing.length >= 2, `${key} ${locale} healing`);
        assert.ok(copy.faqs.length >= 2, `${key} ${locale} faq`);
        const blob = JSON.stringify(copy);
        assert.match(blob, new RegExp(ADDRESS[locale].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
        assert.equal(/\$\d/.test(blob), false, `${key} ${locale} price`);
        assert.equal(/cheapest|más barat|pinaka-mura|الأرخص|ਸਭ ਤੋਂ ਸਸਤ/i.test(blob), false, `${key} ${locale}`);
        assert.equal(/\bcoupon\b/i.test(blob), false);
        assert.equal(/\b\d{1,5}\s+[A-Za-z].{0,20}\b(street|st|avenue|ave|drive|road|rd)\b/i.test(blob), false);
        for (const guide of copy.guides) {
          assert.equal(isPrunedBlog({ slug: guide.slug }), false, `${key} ${guide.slug}`);
        }
        const links = strengthGuideLinks(copy);
        assert.equal(links.length, copy.guides.length);
      }
    }
  });

  it("calls the device facial Hydro Facial and links only keeper volume posts", () => {
    const hydro = getStrength("hydra-facial", "en");
    assert.match(JSON.stringify(hydro), /Hydro Facial/);
    assert.equal(JSON.stringify(hydro).includes("HydraFacial"), false);
    for (const locale of LOCALES) {
      for (const post of VOLUME_FEATURED_POSTS[locale]) {
        assert.equal(isPrunedBlog({ slug: post.slug }), false, `${locale} ${post.slug}`);
      }
      assert.equal(isPrunedBlog({ slug: VOLUME_COST_POST[locale] }), false, locale);
      assert.equal(isPrunedBlog({ slug: VOLUME_PARKA_POST[locale] }), false, locale);
    }
  });
});
