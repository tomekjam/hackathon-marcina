// Testy sumy faktury + ceny pozycji.
// ZADANIE 1: napraw bug w calculateInvoiceTotal żeby przeszły.

import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateLinePrice, calculateInvoiceTotal } from "../src/pricing.ts";

test("calculateLinePrice — robocizna bez rabatu, VAT 23%", () => {
  // 1 godzina robocizny po 150 zł, bez rabatu → 150 zł netto → 184,50 zł brutto (18450 groszy)
  const result = calculateLinePrice({
    description: "Diagnoza",
    quantity: 1,
    unit_price_cents: 15000n,
    discount_percent: 0,
    is_labor: true,
  });
  assert.ok(result.ok, "Powinno się powieść dla poprawnej pozycji");
  if (result.ok) {
    assert.equal(result.value, 18450n);
  }
});

test("calculateLinePrice — część z rabatem 10%", () => {
  // 2 sztuki po 100 zł, rabat 10% → 180 zł netto → 221,40 zł brutto (22140 groszy)
  const result = calculateLinePrice({
    description: "Filtr oleju",
    quantity: 2,
    unit_price_cents: 10000n,
    discount_percent: 10,
    is_labor: false,
  });
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.value, 22140n);
  }
});

test("calculateLinePrice — niepoprawna ilość zwraca Err", () => {
  const result = calculateLinePrice({
    description: "Nope",
    quantity: 0,
    unit_price_cents: 10000n,
    discount_percent: 0,
    is_labor: false,
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error.kind, "invalid_quantity");
  }
});

test("calculateInvoiceTotal — sumuje wiele pozycji", () => {
  // 184,50 + 221,40 = 405,90 zł = 40590 groszy
  const result = calculateInvoiceTotal([
    {
      description: "Diagnoza",
      quantity: 1,
      unit_price_cents: 15000n,
      discount_percent: 0,
      is_labor: true,
    },
    {
      description: "Filtr oleju",
      quantity: 2,
      unit_price_cents: 10000n,
      discount_percent: 10,
      is_labor: false,
    },
  ]);
  assert.ok(result.ok, "Powinno poprawnie zsumować dwie pozycje");
  if (result.ok) {
    assert.equal(result.value, 40590n, "Suma powinna być sumą cen pozycji");
  }
});

test("calculateInvoiceTotal — pusta faktura = 0", () => {
  const result = calculateInvoiceTotal([]);
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.value, 0n);
  }
});
