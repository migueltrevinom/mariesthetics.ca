import { test } from "node:test";
import assert from "node:assert/strict";

import { escapeRegExp } from "./escapeRegExp";
import { generateOtpCode } from "@/lib/auth/otp";

test("escapeRegExp neutralizes ReDoS and regex metacharacters", () => {
  const malicious = "(a+)+$^[.*]?\\";
  const escaped = escapeRegExp(malicious);
  const re = new RegExp(escaped, "i");
  assert.equal(re.test(malicious), true);
  assert.equal(re.test("aaaaaaaaaaaaaaaaaaaaaaaa!"), false);
});

test("generateOtpCode returns 6-digit numeric strings", () => {
  for (let i = 0; i < 20; i++) {
    const code = generateOtpCode();
    assert.match(code, /^\d{6}$/);
  }
});
