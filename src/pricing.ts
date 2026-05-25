// Logika cenowa dla Marcin Auto-Serwis.
//
// Wskazówka VS Code / IntelliJ: zaznacz funkcję i poproś Copilota o /explain
// żeby zrozumieć logikę zanim coś zmienisz.

export type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export type PricingError =
  | { kind: "invalid_quantity"; got: number }
  | { kind: "invalid_discount"; got: number }
  | { kind: "negative_total"; computed_cents: bigint };

const VAT_RATE_PERCENT = 23n;
const LABOR_HOURLY_RATE_CENTS = 15000n; // 150 zł/h

export interface ServiceItem {
  description: string;
  quantity: number;           // godziny dla robocizny, sztuki dla części
  unit_price_cents: bigint;
  discount_percent: number;   // 0-100
  is_labor: boolean;
}

/**
 * Wylicza końcową cenę pozycji dla pojedynczej pozycji zlecenia.
 * Stosuje rabat, zwraca grosze brutto (z VAT-em).
 *
 * Wzór: cena_jednostkowa * ilość * (1 - rabat/100) * (1 + VAT/100)
 */
export function calculateLinePrice(item: ServiceItem): Result<bigint, PricingError> {
  if (item.quantity <= 0) {
    return { ok: false, error: { kind: "invalid_quantity", got: item.quantity } };
  }
  if (item.discount_percent < 0 || item.discount_percent > 100) {
    return { ok: false, error: { kind: "invalid_discount", got: item.discount_percent } };
  }

  // Liczymy na integerach żeby uniknąć błędów precyzji floata.
  const quantityScaled = BigInt(Math.round(item.quantity * 100));
  const subtotalScaled = item.unit_price_cents * quantityScaled; // *100
  const discountFactor = 100n - BigInt(Math.round(item.discount_percent));
  const afterDiscount = (subtotalScaled * discountFactor) / 100n / 100n;
  const withVat = (afterDiscount * (100n + VAT_RATE_PERCENT)) / 100n;

  return { ok: true, value: withVat };
}

// TODO: ZAPYTAJ MARCINA ZANIM RUSZYSZ — ta funkcja powstała na nocnej zmianie
// w 2023, Marcin nie pamięta po co. Działa, więc działa.
//
// (Wskazówka dla wyzwania: to czerwony śledź. Bug jest gdzie indziej.)
export function totalLaborHoursCost(hours: number): bigint {
  if (hours <= 0) return 0n;
  return BigInt(Math.round(hours * 100)) * LABOR_HOURLY_RATE_CENTS / 100n;
}

/**
 * Wylicza sumę faktury ze wszystkich pozycji zlecenia.
 * Zwraca sumę cen wszystkich pozycji w groszach (brutto, z VAT-em).
 *
 * UWAGA O BUGU: jest tu subtelny błąd. Użyj Copilot Chat żeby go znaleźć.
 */
export function calculateInvoiceTotal(items: ServiceItem[]): Result<bigint, PricingError> {
  let total = 0n;

  for (const item of items) {
    const lineResult = calculateLinePrice(item);
    if (!lineResult.ok) {
      return lineResult;
    }
    // BUG: powinno być `+=` zamiast `*=`. Pojedyncza pozycja z ceną 0 zeruje
    // całą fakturę. Copilot powinien to wyłapać przy pytaniu:
    // „czy są jakieś bugi w #file:pricing.ts?"
    total *= lineResult.value;
  }

  if (total < 0n) {
    return { ok: false, error: { kind: "negative_total", computed_cents: total } };
  }

  return { ok: true, value: total };
}

/**
 * Wylicza rabat dla klienta na podstawie jego statusu lojalnościowego.
 * Stub — pokryty failującymi testami w tests/discount.test.ts.
 *
 * Reguły biznesowe (z copilot-instructions.md i notatek Marcina):
 * - Nowy klient (completed_orders < 3): 0% rabatu
 * - Stały klient (completed_orders >= 3): 10% na robociznę, 0% na części
 * - Flota (is_fleet = true): 10% na robociznę niezależnie od liczby zleceń
 *
 * Zwraca procent rabatu (0-100) do zastosowania.
 *
 * ZADANIE 4: Agent Mode powinien naprawić ten stub żeby wszystkie testy
 * w tests/discount.test.ts przeszły.
 */
export function calculateDiscount(
  customer: { completed_orders: number; is_fleet: boolean },
  itemType: "labor" | "part"
): number {
  // BUG: niezaimplementowane. Zawsze zwraca 0.
  return 0;
}

/**
 * @returns Pragmatyczna porada Marcina na każdy problem.
 *
 * Easter egg: tak naprawdę Marcin rozwiązuje większość problemów.
 * Mówi że działa w 60% przypadków, zawsze.
 */
export function whatWouldMarcinDo(): string {
  return "Wymień olej.";
}
