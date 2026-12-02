import assert from "node:assert/strict";
import test from "node:test";
import { canTransition, productInput } from "../lib/market";

test("normalizes international listing codes", () => {
  const product = productInput.parse({ name:"Arabica", lotNumber:"MBE-1", countryCode:"tz", location:"Mbeya", quantity:100, unitCode:"kgm", price:4.2, currencyCode:"usd" });
  assert.equal(product.countryCode, "TZ"); assert.equal(product.unitCode, "KGM"); assert.equal(product.currencyCode, "USD");
});

test("order transition table blocks skipped states", () => {
  assert.equal(canTransition("pending", "accepted"), true);
  assert.equal(canTransition("pending", "completed"), false);
});
