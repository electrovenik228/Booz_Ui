import type { Dish, DishOption } from "./types";

/**
 * Расчёт цены блюда с опциями. Общий для браузера и сервера:
 * на этапе 4 сервер пересчитывает заказ этой же функцией, не доверяя цене из корзины.
 */

export const getSizes = (dish: Dish): DishOption[] => dish.options.filter((o) => o.group === "size");

export const getAddons = (dish: Dish): DishOption[] => dish.options.filter((o) => o.group === "addon");

/** Размер по умолчанию — первый (самый дешёвый) или null, если размеров нет. */
export const getDefaultSizeId = (dish: Dish): string | null => getSizes(dish)[0]?.id ?? null;

export interface DishSelection {
  sizeId: string | null;
  addonIds: string[];
}

export function calcUnitPrice(dish: Dish, { sizeId, addonIds }: DishSelection): number {
  const size = getSizes(dish).find((o) => o.id === sizeId);
  const addons = getAddons(dish).filter((o) => addonIds.includes(o.id));
  return dish.price + (size?.priceDelta ?? 0) + addons.reduce((sum, o) => sum + o.priceDelta, 0);
}

/** Минимальная цена для карточки («от 350 сом»). */
export function getMinPrice(dish: Dish): number {
  const deltas = getSizes(dish).map((o) => o.priceDelta);
  return dish.price + (deltas.length ? Math.min(...deltas) : 0);
}

export const hasPriceRange = (dish: Dish): boolean => new Set(getSizes(dish).map((o) => o.priceDelta)).size > 1;

/** Подпись выбранных опций: «Большой · 600 г, Доп. мясо». */
export function describeSelection(dish: Dish, { sizeId, addonIds }: DishSelection): string {
  const size = getSizes(dish).find((o) => o.id === sizeId);
  const addons = getAddons(dish).filter((o) => addonIds.includes(o.id));
  return [size?.name, ...addons.map((o) => o.name)].filter(Boolean).join(", ");
}
