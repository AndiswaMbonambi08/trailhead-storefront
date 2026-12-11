import test from "node:test";
import assert from "node:assert/strict";
import { discountStatus } from "../app/lib/discount-status.mjs";

test("pending wins over an optimistic rejection", () => {
  assert.equal(discountStatus({
    code: "EXAMPLE", applicable: false, pending: true,
  }), "Checking");
});

test("pending wins over an earlier acceptance", () => {
  assert.equal(discountStatus({
    code: "EXAMPLE", applicable: true, pending: true,
  }), "Checking");
});

test("rejected code reports Shopify's rejection", () => {
  assert.equal(discountStatus({
    code: "CLUB10", applicable: false,
  }), "Doesn't apply to this cart");
});

test("accepted ordinary code is applied", () => {
  assert.equal(discountStatus({
    code: "EXAMPLE", applicable: true,
  }), "Applied");
});

test("accepted members code remains cautious", () => {
  assert.equal(discountStatus({
    code: " club10 ", applicable: true,
  }), "Members' code: confirmed at checkout");
});

test("missing response never promises acceptance", () => {
  assert.equal(discountStatus({ code: "EXAMPLE" }), "Checking");
});
