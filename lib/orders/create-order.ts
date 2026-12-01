import "server-only";
import { getDishesByIds } from "@/lib/menu";
import { calcUnitPrice, describeSelection, getAddons, getSizes } from "@/lib/menu/pricing";
import type { Dish } from "@/lib/menu/types";
import { isOpenAt, isValidSlot } from "@/lib/shop/hours";
import { normalizePhone } from "@/lib/shop/phone";
import { findPromo } from "@/lib/shop/promo-repository";
import { computeTotals, type Totals } from "@/lib/shop/totals";
import { createServiceClient } from "@/lib/supabase/server";
import type { OrderErrorCode, OrderItemInput, OrderRequest } from "./schema";

/** Что сохраняем в order_items.options_json: выбор (для «Повторить заказ») и подпись. */
export interface OrderItemOptions {
  sizeId: string | null;
  addonIds: string[];
  label: string;
}

export interface CreatedOrder {
  id: string;
  number: number;
  totals: Totals;
}

export type CreateOrderResult =
  | { ok: true; order: CreatedOrder }
  | { ok: false; code: OrderErrorCode; totals?: Totals };

/** Опции принадлежат блюду; размер обязателен, если у блюда есть размеры. */
function isValidSelection(dish: Dish, item: OrderItemInput): boolean {
  const sizeIds = getSizes(dish).map((o) => o.id);
  const addonIds = getAddons(dish).map((o) => o.id);
  const sizeOk = sizeIds.length ? item.sizeId !== null && sizeIds.includes(item.sizeId) : item.sizeId === null;
  const addonsOk =
    item.addonIds.every((id) => addonIds.includes(id)) && new Set(item.addonIds).size === item.addonIds.length;
  return sizeOk && addonsOk;
}

/**
 * Серверная сборка заказа: цены берутся из базы, а не из браузера (раздел 7 ТЗ),
 * затем заказ, позиции и списание промокода пишутся одной транзакцией (place_order).
 */
export async function createOrder(input: OrderRequest, now = new Date()): Promise<CreateOrderResult> {
  const dishes = await getDishesByIds(input.items.map((i) => i.dishId));

  const items = [];
  for (const item of input.items) {
    const dish = dishes.get(item.dishId);
    if (!dish || !dish.isAvailable || !isValidSelection(dish, item)) return { ok: false, code: "dish_unavailable" };
    const selection = { sizeId: item.sizeId, addonIds: item.addonIds };
    const options: OrderItemOptions = { ...selection, label: describeSelection(dish, selection) };
    items.push({
      dish_id: dish.id,
      dish_name: dish.name,
      options_json: options,
      qty: item.qty,
      unit_price: calcUnitPrice(dish, selection),
    });
  }

  let promo = null;
  if (input.promoCode) {
    const found = await findPromo(input.promoCode, now);
    if ("error" in found) return { ok: false, code: "promo_invalid" };
    promo = found.promo;
  }

  const subtotal = items.reduce((sum, i) => sum + i.unit_price * i.qty, 0);
  const totals = computeTotals({ subtotal, deliveryType: input.deliveryType, zoneId: input.zoneId, promo });

  if (totals.belowMinBy > 0) return { ok: false, code: "min_order", totals };
  if (input.timing === "asap" && !isOpenAt(now)) return { ok: false, code: "closed" };
  if (input.timing === "scheduled" && !isValidSlot(input.scheduledAt, now)) return { ok: false, code: "bad_slot" };
  if (totals.total !== input.clientTotal) return { ok: false, code: "total_mismatch", totals };

  const isDelivery = input.deliveryType === "delivery";
  const { data, error } = await createServiceClient()
    .rpc("place_order", {
      p_order: {
        customer_name: input.name,
        phone: normalizePhone(input.phone),
        address: isDelivery ? `${input.street}, ${input.house}` : null,
        apartment: isDelivery ? input.apartment : null,
        entrance: isDelivery ? input.entrance : null,
        floor: isDelivery ? input.floor : null,
        comment: input.comment,
        delivery_type: input.deliveryType,
        zone_id: isDelivery ? input.zoneId : null,
        scheduled_at: input.timing === "scheduled" ? input.scheduledAt : null,
        payment_method: input.paymentMethod,
        subtotal: totals.subtotal,
        delivery_fee: totals.deliveryFee,
        discount: totals.discount,
        total: totals.total,
        promo_code: promo?.code ?? null,
      },
      p_items: items,
    })
    .single<{ id: string; number: number }>();

  if (error) {
    // Промокод мог закончиться между проверкой и записью.
    if (error.message.includes("promo_invalid")) return { ok: false, code: "promo_invalid" };
    throw new Error(`Supabase: place_order: ${error.message}`);
  }

  return { ok: true, order: { id: data.id, number: data.number, totals } };
}
