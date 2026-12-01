import { NextResponse } from "next/server";
import { z } from "zod";
import { findPromo } from "@/lib/shop/promo-repository";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({ code: z.string().trim().min(1).max(32) });

/** Проверка промокода из корзины. Окончательно скидка пересчитывается при оформлении. */
export async function POST(request: Request) {
  if (!rateLimit(`promo:${clientIp(request.headers)}`, 20, 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "not_found" }, { status: 400 });

  const result = await findPromo(parsed.data.code, new Date());
  // Неверный промокод — обычный бизнес-ответ (200), а не ошибка HTTP: консоль браузера остаётся чистой.
  if ("error" in result) return NextResponse.json({ ok: false, error: result.error });
  return NextResponse.json({ ok: true, promo: result.promo });
}
