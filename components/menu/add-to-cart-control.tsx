"use client";

import { AnimatePresence, m } from "framer-motion";
import { Plus } from "lucide-react";
import { QuantityControl } from "@/components/ui/quantity-control";
import { flyToCart } from "@/lib/cart/fly-to-cart";
import { defaultSelection, makeItemKey, useCartStore, useDefaultLineQty, MAX_QTY } from "@/lib/cart/store";
import type { Dish } from "@/lib/menu/types";
import { t } from "@/content";

/** Кнопка «+» на карточке; после добавления превращается в счётчик «− 1 +». */
export function AddToCartControl({ dish }: { dish: Dish }) {
  const qty = useDefaultLineQty(dish);
  const add = useCartStore((s) => s.add);
  const setQty = useCartStore((s) => s.setQty);
  const key = makeItemKey(dish.id, defaultSelection(dish));

  if (!dish.isAvailable) {
    return (
      <span className="flex min-h-tap items-center rounded-xl bg-muted px-3 text-xs font-semibold text-muted-foreground">
        {t.menu.unavailable}
      </span>
    );
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {qty === 0 ? (
        <m.button
          key="add"
          type="button"
          onClick={(event) => {
            const card = event.currentTarget.closest("article");
            add(dish);
            flyToCart(card);
          }}
          aria-label={t.menu.addDish(dish.name)}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          whileTap={{ scale: 0.9 }}
          className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover"
        >
          <Plus className="size-5" aria-hidden />
        </m.button>
      ) : (
        <m.div
          key="counter"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
        >
          <QuantityControl
            value={qty}
            max={MAX_QTY}
            onDecrement={() => setQty(key, qty - 1)}
            onIncrement={() => setQty(key, qty + 1)}
          />
        </m.div>
      )}
    </AnimatePresence>
  );
}
