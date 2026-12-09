import type { Locale } from "@/components/i18n/LanguageContext";

export type LandingKey =
  | "volume-lashes"
  | "lash-extensions"
  | "lash-extensions-west"
  | "powder-brows"
  | "lip-blush"
  | "lip-neutralization"
  | "facial-west"
  | "hydra-facial"
  | "anti-aging-facial"
  | "deep-cleansing-facial";

export type LandingMatch =
  | { type: "category"; category: string }
  /**
   * One named service. Matched by stable Mongo id, slug, or normalized name, so a rename,
   * a cleared slug, or a duration edit in the admin cannot drop the page's service.
   */
  | { type: "service"; ids: string[]; slugs: string[]; names: string[]; category?: string }
  /** Volume Set + Volume Fill. Matched by name or id because Volume Fill's slug may be empty. */
  | { type: "volumeLashes" }
  /** Hydro Facial. Matched by id or name because the live slug is empty. */
  | { type: "hydraFacial" }
  /** Hybrid and volume lash sets and fills only. Lifts, tints, and classic sets are excluded. */
  | { type: "hybridOrVolumeLashes" };

export type LandingDefinition = {
  key: LandingKey;
  match: LandingMatch;
  /** Preferred service for hero image / primary CTA when multiple match */
  heroServiceSlug: string;
  slugs: Record<Locale, string>;
};

export type LandingFaq = { q: string; a: string };

export type LandingContent = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  intro: string[];
  whatToExpect: string[];
  aftercare: string[];
  faqs: LandingFaq[];
  pricingHeading: string;
  relatedBlogHeading: string;
  locationLinkLabel: string;
  bookCta: string;
  allServicesLabel: string;
};

export type ResolvedLanding = {
  definition: LandingDefinition;
  locale: Locale;
  pathSlug: string;
};
