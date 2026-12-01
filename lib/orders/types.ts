import type { Dish } from "@/lib/menu/types";

/** Позиция для «Повторить заказ»: блюдо с актуальной ценой и выбранные опции. */
export interface RepeatItem {
  dish: Dish;
  sizeId: string | null;
  addonIds: string[];
  qty: number;
}
