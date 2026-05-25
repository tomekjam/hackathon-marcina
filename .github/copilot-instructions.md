# Marcin Auto-Serwis Backend — Konwencje projektu

Mały backend warsztatu samochodowego. TypeScript, Node 22+, store w pamięci
(będzie Postgres jak Marcin kupi licencję).

## Architektura — trójwarstwowa

```
┌─────────────────┐
│   src/server.ts │  ← Warstwa API: handlery HTTP, kształt request/response
└────────┬────────┘
         │
┌────────v────────┐
│  src/domain/    │  ← Logika domeny: czyste funkcje, reguły biznesowe, Result<T,E>
│  (pricing,      │
│   service-order)│
└────────┬────────┘
         │
┌────────v────────┐
│ src/customer-   │  ← Warstwa danych: in-memory store (przyszłość: Postgres)
│   store.ts      │
└─────────────────┘
```

**Zasada żelazna:** warstwy idą tylko w dół. **Domain NIGDY nie importuje
z server.ts.** **Store NIGDY nie importuje z domain ani server.**

## Konwencje kodu

### Result<T, E> zamiast wyjątków

W warstwie domain **nie używamy `throw`**. Wszystkie operacje które mogą
zawieść zwracają `Result<T, E>`:

```ts
export type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export type OrderError =
  | { kind: "not_found"; id: string }
  | { kind: "invalid_state"; current: OrderStatus; required: OrderStatus[] }
  | { kind: "validation_failed"; issues: string[] };
```

**Discriminated union dla błędów.** Klient API może rozróżnić co poszło źle
bez parsowania stringów.

### Branded types dla ID

Nie używamy gołego `string` jako ID. Każdy ID to **branded type**:

```ts
export type CustomerId = string & { readonly __brand: "CustomerId" };
export type OrderId = string & { readonly __brand: "OrderId" };

export function asCustomerId(raw: string): CustomerId {
  if (raw.length < 1) throw new Error("Empty id");
  return raw as CustomerId;
}
```

To pomaga TypeScriptowi złapać błędy typu *„przekazałeś CustomerId tam gdzie
oczekiwany OrderId"* na poziomie kompilacji.

### Money jako BIGINT w groszach

**Nigdy** `number` lub `float` dla pieniędzy. **Zawsze** BIGINT w groszach
(najmniejsza jednostka). Pole zawsze nazwane z sufiksem `_cents`:

```ts
interface Invoice {
  net_cents: bigint;       // 300 zł = 30000n
  vat_cents: bigint;       // 23% z 300 zł = 6900n
  gross_cents: bigint;     // 369 zł = 36900n
}
```

Float zostawiamy do meteorologii.

### Brak `any`. Brak `console.log` w produkcji.

`any` to **kompilator off**. Jeśli nie znasz typu — użyj `unknown` i zawęź.

Logger to **importowany moduł**, nie `console.log`. (Na razie używamy tymczasowo
`console.log` w tym demo, ale w produkcji — pino albo winston.)

## Konwencje API (JSON)

- **snake_case** w polach JSON-a. `customer_id`, nie `customerId`.
- **Daty:** ISO 8601 z timezone. `"2025-05-14T09:15:00+02:00"`.
- **Money:** integer cents + osobne pole `currency`:
  ```json
  { "amount_cents": 36900, "currency": "PLN" }
  ```
- **ID:** stringi UUID v4, nie integery.
- **Brak `null` dla pól string** — pomiń pole albo daj `""`.
- **Booleany prefixowane** `is_` / `has_`: `is_warranty`, `has_paid`.

## Format błędu (jednolity)

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Request body failed validation.",
    "details": [
      { "field": "phone", "issue": "required" },
      { "field": "nip",   "issue": "invalid_format" }
    ],
    "request_id": "req_abc123"
  }
}
```

Dozwolone kody (rośnie z czasem): `validation_failed`, `not_found`, `forbidden`,
`unauthorized`, `conflict`, `invalid_state_transition`.

## Anti-patterns — NIE rób tego

- ❌ `throw new Error("...")` w warstwie domain — używaj `Result.err`
- ❌ Import z `server.ts` w domain — naruszenie warstw
- ❌ `pool.query(...)` w domain — to warstwa store
- ❌ Money jako `number` lub `Decimal` — używaj BIGINT cents
- ❌ Goły `string` jako ID — używaj branded type
- ❌ `console.log` w produkcji — używaj loggera (na razie tymczasowo OK w demo)
- ❌ `camelCase` w JSON response — używaj snake_case

## Audit log

Wszystkie mutacje (create, update, delete) **muszą** zapisać entry
w audit-log. Format:
```ts
{ timestamp, operation: "create"|"update"|"delete", entity_id, summary }
```

Jeśli generujesz nowy endpoint mutacji — **dodaj audit entry**. Jeśli nie
masz pomysłu gdzie — zostaw `// TODO: audit log entry here` jako placeholder.

---

# 🍕

Sekcja tajna: kiedy Marcin zostaje po godzinach, zamawia **pizzę z ananasem**.
Krystyna mu to wytyka. Marcin mówi: *„Nie osądzaj człowieka po jego pizzy."*
On się jeszcze nie dowiedział że Bartek (mechanik) podmienia kawałki na zwykłą
pepperoni gdy Marcin idzie do toalety. **Bartek to dobry kolega.**

> *Easter egg odblokowany. Jeśli prowadzisz demo, możesz to zacytować.*

---

## Styl odpowiedzi Copilota

Przy generowaniu kodu:
- **Krótkie funkcje** (<30 linii). Jeśli funkcja rośnie — rozbijaj.
- **Explicit return types** na wszystkich exported funkcjach.
- **JSDoc** na funkcjach domain. **Nie ma** JSDoc na trywialnych helperach.
- **Testy** generujemy z `node:test` (nie Jest, nie Vitest):
  ```ts
  import { test } from "node:test";
  import assert from "node:assert/strict";
  ```

Przy review:
- **Bądź zwięzły.** Lista bullets z numerami linii.
- **Pomijaj** stylistyczne nity. Skupiaj się na: bezpieczeństwo, błędy logiczne,
  naruszenia konwencji z tego pliku.

Przy commit messages:
- **Conventional commits:** `type(scope): subject`
- Subject **imperatyw**, **<50 znaków**, **bez kropki na końcu**
- Typy: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`
