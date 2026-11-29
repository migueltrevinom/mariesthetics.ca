/**
 * Expired event wrappers → the evergreen keeper.
 * Arabic paths are percent-encoded the same way as other non-Latin URLs.
 * statusCode 301 is a permanent redirect (Next's `permanent: true` is 308).
 *
 * Language-matched fall-shed and dark-mornings posts were later cut, so every
 * rule below points at the final English (or, for the Tagalog post-Halloween
 * facial, Tagalog) keeper. A cut target would be a second hop.
 * Do not add Christmas Market or the English volume cost post here; those are
 * keepers. Cat-eye and other near-duplicates live in the prune map, not here.
 */
const FALL_SHED = "/blog/classic-lash-fill-west-edmonton-fall-shed-november";
const DARK_MORNINGS = "/blog/volume-lash-fill-west-edmonton-no-fall-back-dark-mornings-fill-rhythm";
const EN_SLUGGING = "/blog/deep-cleansing-facial-edmonton-slugging-season-clogged-pores";
const TL_SLUGGING = "/blog/deep-cleansing-facial-edmonton-vaseline-slugging-baradong-pores";

export const BLOG_CLEANUP_REDIRECTS = [
  {
    source: "/blog/volume-lash-fill-edmonton-scream-dia-de-los-muertos",
    destination: DARK_MORNINGS,
    statusCode: 301,
  },
  {
    source: "/blog/relleno-pestanas-volumen-edmonton-scream-dia-de-muertos",
    destination: DARK_MORNINGS,
    statusCode: 301,
  },
  {
    source: "/blog/volume-lash-fill-edmonton-scream-dia-de-los-muertos-tl",
    destination: DARK_MORNINGS,
    statusCode: 301,
  },
  {
    source: "/blog/edmonton-volume-lash-fill-scream-dia-de-los-muertos",
    destination: DARK_MORNINGS,
    statusCode: 301,
  },
  {
    source:
      "/blog/%D8%AA%D8%B9%D8%A8%D8%A6%D8%A9-%D8%B1%D9%85%D9%88%D8%B4-%D9%81%D9%88%D9%84%D9%8A%D9%88%D9%85-%D8%A7%D8%AF%D9%85%D9%88%D9%86%D8%AA%D9%88%D9%86-scream-%D9%8A%D9%88%D9%85-%D8%A7%D9%84%D9%85%D9%88%D8%AA%D9%89",
    destination: DARK_MORNINGS,
    statusCode: 301,
  },
  {
    source: "/blog/classic-lash-fill-edmonton-before-halloween",
    destination: FALL_SHED,
    statusCode: 301,
  },
  {
    source: "/blog/relleno-pestanas-clasicas-edmonton-antes-de-halloween",
    destination: FALL_SHED,
    statusCode: 301,
  },
  {
    source: "/blog/classic-lash-fill-edmonton-bago-mag-halloween",
    destination: FALL_SHED,
    statusCode: 301,
  },
  {
    source: "/blog/edmonton-classic-lash-fill-halloween-ton-pehlan",
    destination: FALL_SHED,
    statusCode: 301,
  },
  {
    source:
      "/blog/%D8%AA%D8%B9%D8%A8%D8%A6%D8%A9-%D8%B1%D9%85%D9%88%D8%B4-%D9%83%D9%84%D8%A7%D8%B3%D9%8A%D9%83-%D8%A7%D8%AF%D9%85%D9%88%D9%86%D8%AA%D9%88%D9%86-%D9%82%D8%A8%D9%84-%D8%A7%D9%84%D9%87%D8%A7%D9%84%D9%88%D9%8A%D9%86",
    destination: FALL_SHED,
    statusCode: 301,
  },
  {
    source: "/blog/deep-cleansing-facial-edmonton-post-halloween-skin-reset",
    destination: EN_SLUGGING,
    statusCode: 301,
  },
  {
    source: "/blog/deep-cleansing-facial-edmonton-pagkatapos-ng-halloween",
    destination: TL_SLUGGING,
    statusCode: 301,
  },
] as const;
