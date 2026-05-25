// Czerwone testy dla calculateDiscount w src/pricing.ts.
// ZADANIE 4: Agent Mode powinien naprawić implementację w pricing.ts żeby wszystkie
// te testy przeszły. NIE zmieniaj tego pliku testów.

import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateDiscount } from "../src/pricing.ts";

test("nowy klient dostaje 0% rabatu na robociznę", () => {
  const result = calculateDiscount(
    { completed_orders: 0, is_fleet: false },
    "labor"
  );
  assert.equal(result, 0);
});

test("stały klient (3+ zleceń) dostaje 10% na robociznę", () => {
  const result = calculateDiscount(
    { completed_orders: 3, is_fleet: false },
    "labor"
  );
  assert.equal(result, 10, "Stały klient powinien dostać 10% rabatu na robociznę");
});

test("stały klient (5 zleceń) dostaje 10% na robociznę", () => {
  const result = calculateDiscount(
    { completed_orders: 5, is_fleet: false },
    "labor"
  );
  assert.equal(result, 10);
});

test("stały klient dostaje 0% na części (rabat tylko na robociznę)", () => {
  const result = calculateDiscount(
    { completed_orders: 10, is_fleet: false },
    "part"
  );
  assert.equal(result, 0, "Rabat na części to 0% nawet dla stałego klienta");
});

test("klient flotowy dostaje 10% na robociznę od pierwszego zlecenia", () => {
  const result = calculateDiscount(
    { completed_orders: 0, is_fleet: true },
    "labor"
  );
  assert.equal(result, 10, "Flota dostaje 10% rabatu na robociznę od razu");
});

test("klient flotowy też dostaje 0% na części", () => {
  const result = calculateDiscount(
    { completed_orders: 50, is_fleet: true },
    "part"
  );
  assert.equal(result, 0);
});
