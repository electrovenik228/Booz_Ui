import { NextResponse } from "next/server";
import { createOrder } from "@/lib/orders/create-order";
import { orderRequestSchema, type OrderErrorCode } from "@/lib/orders/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const fail = (code: OrderErrorCode, status: number, extra: object = {}) =>
  NextResponse.json({ ok: false, code, ...extra }, { status });

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);

  // Honeypot: боту отвечаем «успехом», но заказ не создаём.
  if (body && typeof body === "object" && "website" in body && body.website) {
    return NextResponse.json({ ok: true, order: { id: null, number: 0 } });
  }

  if (!rateLimit(`order:${clientIp(request.headers)}`, 5, 10 * 60 * 1000)) {
    return fail("rate_limited", 429);
  }

  const parsed = orderRequestSchema.safeParse(body);
  if (!parsed.success) return fail("invalid", 400);

  try {
    const result = await createOrder(parsed.data);
    // Бизнес-отказы (мин. сумма, слот, цены изменились) — ответ 200 с ok:false и кодом причины.
    if (!result.ok) return fail(result.code, 200, result.totals ? { totals: result.totals } : {});
    // Здесь будет уведомление в Telegram (бот подключим позже).
    return NextResponse.json({ ok: true, order: result.order }, { status: 201 });
  } catch (error) {
    console.error(error);
    return fail("server_error", 500);
  }
}
