import { NextResponse } from "next/server";
import { getDishesByIds } from "@/lib/menu";
import { getAddons, getSizes } from "@/lib/menu/pricing";
import { getOrderItemsForRepeat } from "@/lib/orders/repository";
import type { RepeatItem } from "@/lib/orders/types";

type Params = { params: Promise<{ id: string }> };

/**
 * «Повторить заказ»: позиции прошлого заказа с актуальными ценами.
 * Блюда, которых больше нет или нет в наличии, пропускаем.
 */
export async function GET(_request: Request, { params }: Params) {
  const items = await getOrderItemsForRepeat((await params).id);
  if (!items) return NextResponse.json({ ok: false }, { status: 404 });

  const dishes = await getDishesByIds(items.flatMap((i) => (i.dishId ? [i.dishId] : [])));
  const result: RepeatItem[] = [];
  let skipped = 0;

  for (const item of items) {
    const dish = item.dishId ? dishes.get(item.dishId) : undefined;
    if (!dish || !dish.isAvailable) {
      skipped += 1;
      continue;
    }
    const sizes = getSizes(dish).map((o) => o.id);
    const addons = getAddons(dish).map((o) => o.id);
    // Если размер удалили — берём размер по умолчанию; удалённые добавки отбрасываем.
    const sizeId = item.options.sizeId && sizes.includes(item.options.sizeId) ? item.options.sizeId : (sizes[0] ?? null);
    const addonIds = (item.options.addonIds ?? []).filter((id) => addons.includes(id));
    result.push({ dish, sizeId, addonIds, qty: item.qty });
  }

  return NextResponse.json({ ok: true, items: result, skipped });
}
