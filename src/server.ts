// Mały serwer HTTP dla backendu Marcin Auto-Serwis.
// Tylko stdlib (bez Express dla uproszczenia wyzwania).
//
// ZADANIE 3: dodaj endpoint POST /service-orders/:id/cancel.
//
// UWAGA BEZPIECZEŃSTWA DLA BONUSU B3: jest tu co najmniej jedna podatność.
// Wskazówka: pomyśl o tym co użytkownik wkleja w request body albo URL.

import { createServer } from "node:http";
import { listAllCustomers, registerCustomer, getCustomerById, asCustomerId } from "./customer-store.js";
import { listOrders, createOrder, getOrderById, asOrderId } from "./service-order.js";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const method = req.method ?? "GET";

  // CORS preflight (Marcin niespecjalnie rozumie CORS ale Krystyna powiedziała
  // że to potrzebne do jej dashboardu).
  if (method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  try {
    // ─── GET /customers ─────────────────────────────────────────────────────
    if (method === "GET" && url.pathname === "/customers") {
      const all = listAllCustomers();
      sendJson(res, 200, { data: all, meta: { total_count: all.length } });
      return;
    }

    // ─── GET /customers/:id ─────────────────────────────────────────────────
    if (method === "GET" && url.pathname.startsWith("/customers/")) {
      const rawId = url.pathname.split("/")[2];
      // BEZPIECZEŃSTWO: rawId jest niesprawdzone — `asCustomerId` rzuci dla pustego,
      // ale nie ma walidacji długości/formatu. Akceptowalne dla in-memory demo,
      // ale w prod chcielibyśmy sprawdzenia formatu UUID (bonus B3).
      const customer = getCustomerById(asCustomerId(rawId));
      if (!customer) {
        sendJson(res, 404, errorBody("not_found", `Klient ${rawId} nie znaleziony`));
        return;
      }
      sendJson(res, 200, customer);
      return;
    }

    // ─── POST /customers ────────────────────────────────────────────────────
    if (method === "POST" && url.pathname === "/customers") {
      const body = await readJsonBody(req);
      // ⚠️ BONUS B3 — co jest nie tak z przekazaniem `body` prosto do registerCustomer?
      // (Spoiler: prototype pollution jeśli body zawiera `__proto__`,
      //  i żadnej walidacji wejścia.)
      const customer = registerCustomer(body);
      sendJson(res, 201, customer);
      return;
    }

    // ─── GET /service-orders ────────────────────────────────────────────────
    if (method === "GET" && url.pathname === "/service-orders") {
      const all = listOrders();
      sendJson(res, 200, { data: all, meta: { total_count: all.length } });
      return;
    }

    // ─── GET /service-orders/:id ────────────────────────────────────────────
    if (method === "GET" && url.pathname.startsWith("/service-orders/") &&
        !url.pathname.endsWith("/cancel")) {
      const rawId = url.pathname.split("/")[2];
      const order = getOrderById(asOrderId(rawId));
      if (!order) {
        sendJson(res, 404, errorBody("not_found", `Zlecenie ${rawId} nie znalezione`));
        return;
      }
      sendJson(res, 200, order);
      return;
    }

    // ─── POST /service-orders ───────────────────────────────────────────────
    if (method === "POST" && url.pathname === "/service-orders") {
      const body = await readJsonBody(req);
      const order = createOrder(body);
      sendJson(res, 201, order);
      return;
    }

    // ─── POST /service-orders/:id/cancel ────────────────────────────────────
    // ZADANIE 3: zaimplementuj to. Użyj Plan Mode żeby zaprojektować zmianę.
    // Nie pisz tu kodu przedwcześnie — hackathon cię przeprowadzi.

    // ─── Easter egg: GET /marcin-says ───────────────────────────────────────
    if (method === "GET" && url.pathname === "/marcin-says") {
      sendJson(res, 200, { advice: "Wymień olej." });
      return;
    }

    sendJson(res, 404, errorBody("not_found", `${method} ${url.pathname} nie znaleziony`));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Nieznany błąd";
    sendJson(res, 500, errorBody("internal_error", message));
  }
});

// ─── Helpery ───────────────────────────────────────────────────────────────

function sendJson(res: any, status: number, body: unknown): void {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  });
  // Uwaga: JSON.stringify nie obsługuje BigInt domyślnie. Dla demo akceptujemy
  // że pola pieniężne wymagałyby custom serializera w produkcji.
  res.end(JSON.stringify(body, (_, v) => typeof v === "bigint" ? v.toString() : v));
}

function errorBody(code: string, message: string) {
  return {
    error: {
      code,
      message,
      request_id: `req_${Math.random().toString(36).slice(2, 10)}`,
    },
  };
}

async function readJsonBody(req: any): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf-8");
  if (!raw) return {};
  return JSON.parse(raw);
}

if (process.env.START_SERVER === "1") {
  server.listen(PORT, () => {
    console.log(`Backend Marcin Auto-Serwis nasłuchuje na http://localhost:${PORT}`);
    console.log(`Spróbuj: curl http://localhost:${PORT}/marcin-says`);
  });
}

export { server };
