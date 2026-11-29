import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BLOG_CLEANUP_REDIRECTS } from "./cleanupRedirects";
import { blogPostPath } from "./slug";

const VOLUME_AR_FROM = "تعبئة-رموش-فوليوم-ادمونتون-scream-يوم-الموتى";
const CLASSIC_AR_FROM = "تعبئة-رموش-كلاسيك-ادمونتون-قبل-الهالوين";
const FALL_SHED = "/blog/classic-lash-fill-west-edmonton-fall-shed-november";
const DARK_MORNINGS = "/blog/volume-lash-fill-west-edmonton-no-fall-back-dark-mornings-fill-rhythm";

describe("blog cleanup redirects", () => {
  it("301s expired Halloween URLs to a keeper in one hop", () => {
    const bySource = Object.fromEntries(BLOG_CLEANUP_REDIRECTS.map((r) => [r.source, r.destination]));
    assert.equal(BLOG_CLEANUP_REDIRECTS.length, 12);
    assert.equal(bySource["/blog/volume-lash-fill-edmonton-scream-dia-de-los-muertos"], DARK_MORNINGS);
    assert.equal(bySource["/blog/relleno-pestanas-volumen-edmonton-scream-dia-de-muertos"], DARK_MORNINGS);
    assert.equal(bySource["/blog/volume-lash-fill-edmonton-scream-dia-de-los-muertos-tl"], DARK_MORNINGS);
    assert.equal(bySource["/blog/edmonton-volume-lash-fill-scream-dia-de-los-muertos"], DARK_MORNINGS);
    assert.equal(bySource[blogPostPath(VOLUME_AR_FROM)], DARK_MORNINGS);
    assert.equal(bySource["/blog/classic-lash-fill-edmonton-before-halloween"], FALL_SHED);
    assert.equal(bySource["/blog/relleno-pestanas-clasicas-edmonton-antes-de-halloween"], FALL_SHED);
    assert.equal(bySource["/blog/classic-lash-fill-edmonton-bago-mag-halloween"], FALL_SHED);
    assert.equal(bySource["/blog/edmonton-classic-lash-fill-halloween-ton-pehlan"], FALL_SHED);
    assert.equal(bySource[blogPostPath(CLASSIC_AR_FROM)], FALL_SHED);
    assert.equal(
      bySource["/blog/deep-cleansing-facial-edmonton-post-halloween-skin-reset"],
      "/blog/deep-cleansing-facial-edmonton-slugging-season-clogged-pores"
    );
    assert.equal(
      bySource["/blog/deep-cleansing-facial-edmonton-pagkatapos-ng-halloween"],
      "/blog/deep-cleansing-facial-edmonton-vaseline-slugging-baradong-pores"
    );
    for (const rule of BLOG_CLEANUP_REDIRECTS) assert.equal(rule.statusCode, 301);
  });

  it("does not redirect Christmas Market or the English volume cost post", () => {
    const blob = BLOG_CLEANUP_REDIRECTS.map((r) => `${r.source} ${r.destination}`).join("\n");
    assert.equal(blob.includes("christmas-market"), false);
    assert.equal(blob.includes("volume-lash-cost"), false);
  });
});
