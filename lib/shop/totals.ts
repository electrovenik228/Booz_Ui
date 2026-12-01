import { siteConfig } from "@/lib/site-config";
import { calcDiscount, type AppliedPromo } from "./promo";

export type DeliveryType = "delivery" | "pickup";

export interface TotalsInput {
  subtotal: number;
  deliveryType: DeliveryType;
  zoneId: string | null;
  promo: AppliedPromo | null;
}

export interface Totals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  minOrder: number;
  /** Сколько не хватает до минимальной суммы (0 — достаточно). */
  belowMinBy: number;
  /** Сколько осталось до бесплатной доставки (0 — уже бесплатно или самовывоз). */
  leftForFreeDelivery: number;
}

export const getZone = (zoneId: string | null) =>
  siteConfig.delivery.zones.find((z) => z.id === zoneId) ?? siteConfig.delivery.zones[0];

/**
 * Итоги заказа. Одна функция для корзины, чекаута и сервера — суммы всегда совпадают.
 * Минимальная сумма и порог бесплатной доставки считаются по сумме блюд до скидки.
 */
export function computeTotals({ subtotal, deliveryType, zoneId, promo }: TotalsInput): Totals {
  const { minOrder, freeFrom } = siteConfig.delivery;
  const isDelivery = deliveryType === "delivery";
  const freeDelivery = subtotal >= freeFrom;
  const deliveryFee = isDelivery && !freeDelivery ? getZone(zoneId).fee : 0;
  const discount = calcDiscount(subtotal, promo);

  return {
    subtotal,
    discount,
    deliveryFee,
    total: subtotal - discount + deliveryFee,
    minOrder,
    belowMinBy: Math.max(0, minOrder - subtotal),
    leftForFreeDelivery: isDelivery && !freeDelivery ? freeFrom - subtotal : 0,
  };
}
