import { test } from "node:test";
import assert from "node:assert/strict";

import { sanitizeBlogHtml } from "./sanitizeHtml";

test("sanitizeBlogHtml preserves normal formatted blog markup", () => {
  const html = `<h2>Lash Care</h2><p>Visit <a href="https://mariesthetics.ca/book">our booking page</a>.</p><img src="https://cdn.verifik.co/lash.jpg" alt="Lashes" />`;
  assert.equal(sanitizeBlogHtml(html), html);
});

test("sanitizeBlogHtml strips executable tags, event handlers, and unsafe URIs", () => {
  const dirty =
    `<p onclick="alert(1)">Hello</p>` +
    `<script>alert('xss')</script>` +
    `<iframe src="https://evil.example"></iframe>` +
    `<svg onload="alert(2)"></svg>` +
    `<a href="javascript:alert(3)">click</a>` +
    `<img src="x" onerror="alert(4)">` +
    `<scr<script>ipt>alert(5)</scr</script>ipt>`;

  const clean = sanitizeBlogHtml(dirty);
  assert.ok(!clean.toLowerCase().includes("<script"));
  assert.ok(!clean.toLowerCase().includes("<iframe"));
  assert.ok(!clean.toLowerCase().includes("<svg"));
  assert.ok(!clean.toLowerCase().includes("onclick="));
  assert.ok(!clean.toLowerCase().includes("onerror="));
  assert.ok(!clean.toLowerCase().includes("onload="));
  assert.ok(!clean.toLowerCase().includes("javascript:"));
  assert.ok(clean.includes("<p>Hello</p>"));
});
