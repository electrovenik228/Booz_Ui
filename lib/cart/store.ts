"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Dish } from "@/lib/menu/types";
import { calcUnitPrice, describeSelection, getDefaultSizeId, type DishSelection } from "@/lib/menu/pricing";
import type { AppliedPromo } from "@/lib/shop/promo";

export interface CartItem {
  /** Уникальный ключ позиции: блюдо + размер + добавки. */
  key: string;
  dishId: string;
  slug: string;
  name: string;
  imageUrl: string;
  sizeId: string | null;
  addonIds: string[];
  optionsLabel: string;
  unitPrice: number;
  qty: number;
}

interface CartState {
  items: CartItem[];
  promo: AppliedPromo | null;
  add: (dish: Dish, selection?: DishSelection, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  setPromo: (promo: AppliedPromo | null) => void;
  clear: () => void;
}

export const MAX_QTY = 50;

export function makeItemKey(dishId: string, { sizeId, addonIds }: DishSelection): string {
  return [dishId, sizeId ?? "-", ...[...addonIds].sort()].join("|");
}

export const defaultSelection = (dish: Dish): DishSelection => ({
  sizeId: getDefaultSizeId(dish),
  addonIds: [],
});

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      promo: null,
      add: (dish, selection = defaultSelection(dish), qty = 1) =>
        set((state) => {
          const key = makeItemKey(dish.id, selection);
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i,
              ),
            };
          }
          const item: CartItem = {
            key,
            dishId: dish.id,
            slug: dish.slug,
            name: dish.name,
            imageUrl: dish.imageUrl,
            sizeId: selection.sizeId,
            addonIds: [...selection.addonIds].sort(),
            optionsLabel: describeSelection(dish, selection),
            unitPrice: calcUnitPrice(dish, selection),
            qty: Math.min(MAX_QTY, qty),
          };
          return { items: [...state.items, item] };
        }),
      setQty: (key, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.key !== key)
              : state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)),
        })),
      setPromo: (promo) => set({ promo }),
      clear: () => set({ items: [], promo: null }),
    }),
    {
      name: "booz-ui-cart",
      // v2: меню переехало в Supabase (UUID вместо тестовых id) — старые корзины сбрасываем.
      version: 2,
      migrate: () => ({ items: [], promo: null }),
      // Восстанавливаем из localStorage после гидрации, чтобы не было расхождения с SSR.
      skipHydration: true,
    },
  ),
);

/** Количество позиции блюда в базовой комплектации — для счётчика на карточке. */
export const useDefaultLineQty = (dish: Dish): number =>
  useCartStore((s) => s.items.find((i) => i.key === makeItemKey(dish.id, defaultSelection(dish)))?.qty ?? 0);
