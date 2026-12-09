import type { LandingDefinition } from "./types";

export const SERVICE_LANDING_PAGES: LandingDefinition[] = [
  {
    key: "volume-lashes",
    match: { type: "volumeLashes" },
    heroServiceSlug: "volume-set",
    slugs: {
      en: "volume-lashes-edmonton",
      es: "pestanas-de-volumen-edmonton",
      tl: "volume-lashes-edmonton-tl",
      pa: "volume-lashes-edmonton-pa",
      ar: "رموش-فوليوم-ادمونتون",
    },
  },
  {
    key: "lash-extensions",
    match: { type: "category", category: "lashes" },
    heroServiceSlug: "classic-set",
    slugs: {
      en: "lash-extensions-edmonton",
      es: "extensiones-de-pestanas-edmonton-oeste",
      tl: "lash-extensions-west-edmonton-tl",
      pa: "lash-extensions-west-edmonton-pa",
      ar: "وصلات-رموش-ادمونتون-الغرب",
    },
  },
  {
    key: "lash-extensions-west",
    match: { type: "hybridOrVolumeLashes" },
    heroServiceSlug: "volume-set",
    slugs: {
      en: "lash-extensions-west-edmonton",
      es: "extensiones-pestanas-west-edmonton",
      tl: "lashes-west-edmonton-tl",
      pa: "lashes-west-edmonton-pa",
      ar: "رموش-غرب-ادمونتون",
    },
  },
  {
    key: "powder-brows",
    match: {
      type: "service",
      ids: ["6a6ec8e36bbb26a316fb202c"],
      slugs: ["soft-powder-brows"],
      names: ["Soft Powder Brows", "Powder Brows"],
      category: "permanentMakeUp",
    },
    heroServiceSlug: "soft-powder-brows",
    slugs: {
      en: "powder-brows-edmonton",
      es: "cejas-polvo-edmonton",
      tl: "powder-brows-edmonton-tl",
      pa: "powder-brows-edmonton-punjabi",
      ar: "حواجب-بودرة-ادمونتون",
    },
  },
  {
    key: "lip-blush",
    match: {
      type: "service",
      ids: ["6a735899191b0594eab40f2e"],
      slugs: ["lip-blush"],
      names: ["Lip Blush"],
      category: "permanentMakeUp",
    },
    heroServiceSlug: "lip-blush",
    slugs: {
      en: "lip-blush-edmonton",
      es: "lip-blush-edmonton-es",
      tl: "lip-blush-edmonton-tl",
      pa: "lip-blush-edmonton-pa",
      ar: "توريد-شفاه-ادمونتون",
    },
  },
  {
    key: "lip-neutralization",
    match: {
      type: "service",
      ids: ["6a70b05fbb6115f32bac5ad6"],
      slugs: ["lip-neutralization"],
      names: ["Lip Neutralization", "Lip Neutralisation"],
      category: "permanentMakeUp",
    },
    heroServiceSlug: "lip-neutralization",
    slugs: {
      en: "lip-neutralization-edmonton",
      es: "neutralizacion-labios-edmonton",
      tl: "lip-neutralization-edmonton-tl",
      pa: "lip-neutralization-edmonton-pa",
      ar: "حياد-الشفاه-ادمونتون",
    },
  },
  {
    key: "facial-west",
    match: { type: "category", category: "facials" },
    heroServiceSlug: "basic-facial",
    slugs: {
      en: "facial-west-edmonton",
      es: "facial-edmonton-oeste",
      tl: "facial-west-edmonton-tl",
      pa: "facial-west-edmonton-pa",
      ar: "فيشيال-ادمونتون-الغرب",
    },
  },
  {
    key: "hydra-facial",
    match: { type: "hydraFacial" },
    heroServiceSlug: "hydra-facial",
    slugs: {
      en: "hydra-facial-edmonton",
      es: "hydra-facial-edmonton-es",
      tl: "hydra-facial-edmonton-tl",
      pa: "hydra-facial-edmonton-pa",
      ar: "هيدرا-فيشيال-ادمونتون",
    },
  },
  {
    key: "anti-aging-facial",
    match: {
      type: "service",
      ids: ["6a78d5f781a61e538cb40eb2"],
      slugs: ["anti-aging-facial"],
      names: ["Anti-aging Facial", "Anti Aging Facial", "Antiaging Facial"],
      category: "facials",
    },
    heroServiceSlug: "anti-aging-facial",
    slugs: {
      en: "anti-aging-facial-edmonton",
      es: "facial-antiedad-edmonton",
      tl: "anti-aging-facial-edmonton-tl",
      pa: "anti-aging-facial-edmonton-pa",
      ar: "فيشيال-مكافحة-الشيخوخة-ادمونتون",
    },
  },
  {
    key: "deep-cleansing-facial",
    match: {
      type: "service",
      ids: ["6a6ec8e36bbb26a316fb206a"],
      slugs: ["deep-cleansing-facial"],
      names: ["Deep Cleansing Facial", "Deep Cleanse Facial"],
      category: "facials",
    },
    heroServiceSlug: "deep-cleansing-facial",
    slugs: {
      en: "deep-cleansing-facial-edmonton",
      es: "limpieza-profunda-facial-edmonton",
      tl: "deep-cleansing-facial-edmonton-tl",
      pa: "deep-cleansing-facial-edmonton-pa",
      ar: "فيشيال-تنظيف-عميق-ادمونتون",
    },
  },
];

/**
 * Retired service URLs that 308 to a current slug.
 * "lash-extensions-west-edmonton" is a real English page again (lash-extensions-west).
 */
export const LEGACY_SERVICE_LANDING_REDIRECTS: Record<string, string> = {};
