"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cart/store";

/** Подтягивает корзину из localStorage после первой отрисовки. */
export function CartHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);
  return null;
}
