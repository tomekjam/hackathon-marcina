// Logika domeny zleceń serwisowych — to za co Marcin właściwie kasuje.
//
// Cykl życia statusu:
//   received → diagnosis → quoted → accepted → in_progress
//                                            ↘ waiting_parts ↗
//   in_progress → completed → invoiced → paid
//   dowolny → cancelled (oprócz invoiced i paid)
//
// Zadanie 3 doda endpoint `cancel` który respektuje ten cykl.

import type { CustomerId } from "./customer-store";

export type OrderId = string & { readonly __brand: "OrderId" };

export function asOrderId(raw: string): OrderId {
  if (raw.length < 1) throw new Error("Pusty OrderId");
  return raw as OrderId;
}

export type OrderStatus =
  | "received"
  | "diagnosis"
  | "quoted"
  | "accepted"
  | "in_progress"
  | "waiting_parts"
  | "completed"
  | "invoiced"
  | "paid"
  | "cancelled";

export interface ServiceOrder {
  id: OrderId;
  customer_id: CustomerId;
  vehicle_plate: string;        // np. "WX12345"
  reported_issue: string;
  status: OrderStatus;
  is_warranty: boolean;
  mileage_at_reception_km: number;
  created_at: Date;
  completed_at?: Date;
  cancelled_at?: Date;
  cancellation_reason?: string;
}

export type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export type OrderError =
  | { kind: "not_found"; id: string }
  | { kind: "invalid_state"; current: OrderStatus; required: OrderStatus[] }
  | { kind: "validation_failed"; issues: string[] };

const orders = new Map<OrderId, ServiceOrder>();

export function createOrder(
  data: Omit<ServiceOrder, "id" | "status" | "created_at">
): ServiceOrder {
  const id = asOrderId(crypto.randomUUID());
  const order: ServiceOrder = {
    ...data,
    id,
    status: "received",
    created_at: new Date(),
  };
  orders.set(id, order);
  return order;
}

export function getOrderById(id: OrderId): ServiceOrder | undefined {
  return orders.get(id);
}

export function listOrders(): ServiceOrder[] {
  return Array.from(orders.values());
}

// ─────────────────────────────────────────────────────────────────────────────
// ZADANIE 3 doda: cancelOrder(id, reason) — patrz README zadanie 3.
// Plan Mode zaprojektuje + zaimplementuje. Nie pisz tu kodu przedwcześnie.
// ─────────────────────────────────────────────────────────────────────────────
