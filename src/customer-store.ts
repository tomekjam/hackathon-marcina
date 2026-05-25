// Store klientów + walidatory.
// Zadanie demo 2: uzupełnij stuby używając inline suggestions (ghost text).
//
// VS Code: ustaw kursor wewnątrz funkcji, naciśnij Enter, czekaj 1-2 sekundy.
// IntelliJ: tak samo. Tab żeby zaakceptować ghost text.

export type CustomerId = string & { readonly __brand: "CustomerId" };

export function asCustomerId(raw: string): CustomerId {
  if (raw.length < 1) throw new Error("Pusty CustomerId");
  return raw as CustomerId;
}

export type CustomerType = "individual" | "company";

export interface Customer {
  id: CustomerId;
  type: CustomerType;
  // Pola klienta indywidualnego
  first_name?: string;
  last_name?: string;
  // Pola firmy
  company_name?: string;
  nip?: string;             // 10-cyfrowy NIP
  // Wspólne
  phone: string;            // format E.164 wewnętrznie
  email?: string;
  completed_orders: number; // liczba zleceń w statusie 'paid'
  is_fleet: boolean;
  created_at: Date;
}

const customers = new Map<CustomerId, Customer>();

// ─────────────────────────────────────────────────────────────────────────────
// Walidatory — uzupełnij stuby używając inline suggestions (ghost text)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Waliduje polski NIP (Numer Identyfikacji Podatkowej).
 *
 * Reguły:
 * - Musi mieć dokładnie 10 cyfr (usuń myślniki i spacje przed sprawdzaniem)
 * - Musi przejść checksum NIP: wagi [6,5,7,2,3,4,5,6,7] zastosowane do
 *   pierwszych 9 cyfr, suma mod 11 musi się równać 10-tej cyfrze.
 *   Jeśli mod 11 == 10, NIP jest niepoprawny.
 *
 * Zwraca true jeśli poprawny, false w przeciwnym wypadku. Bez zewnętrznych bibliotek.
 */
export function validateNIP(input: string): boolean {
  // ZADANIE 2.1: ustaw kursor tutaj, naciśnij Enter, czekaj na ghost text. Tab żeby zaakceptować.

}

// ZADANIE 2.2: napisz ręcznie sygnaturę dla validatePhonePL, potem niech Copilot
// zasugeruje ciało. Sygnatura powinna brzmieć:
//
//   export function validatePhonePL(input: string): boolean {
//
// Reguły do wyegzekwowania: akceptuje numery z prefixem +48 lub 9-cyfrowe lokalne
// polskie komórki. Usuwa spacje, myślniki i nawiasy przed sprawdzaniem.
// Bez zewnętrznych bibliotek.

/**
 * Generuje numer karty zlecenia.
 * Format: RRRR-NNNN gdzie NNNN to zero-padded numer kolejny w danym roku.
 * Np. "2025-0042" dla 42-go zlecenia w 2025.
 */
export function generateTicketNumber(year: number, sequence: number): string {
  // ZADANIE 2.3: puste ciało. Copilot zasugeruje jednolinijkowiec z JSDoc powyżej.

}

// ─────────────────────────────────────────────────────────────────────────────
// Operacje na store
// ─────────────────────────────────────────────────────────────────────────────

export function registerCustomer(
  data: Omit<Customer, "id" | "created_at" | "completed_orders" | "is_fleet">
): Customer {
  const id = asCustomerId(crypto.randomUUID());
  const customer: Customer = {
    ...data,
    id,
    completed_orders: 0,
    is_fleet: false,
    created_at: new Date(),
  };
  customers.set(id, customer);
  return customer;
}

export function getCustomerById(id: CustomerId): Customer | undefined {
  return customers.get(id);
}

export function listAllCustomers(): Customer[] {
  return Array.from(customers.values());
}

export function incrementCompletedOrders(id: CustomerId): void {
  const c = customers.get(id);
  if (!c) return;
  c.completed_orders += 1;
}
