"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { computeTotals, type DeliveryType } from "@/lib/shop/totals";
import { useCartStore } from "./store";

export function useCartCount(): number {
  return useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0));
}

export function useCartSubtotal(): number {
  return useCartStore((s) => s.items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0));
}

export function useCartTotals(deliveryType: DeliveryType = "delivery", zoneId: string | null = null) {
  const subtotal = useCartSubtotal();
  const promo = useCartStore((s) => s.promo);
  return useMemo(
    () => computeTotals({ subtotal, deliveryType, zoneId, promo }),
    [subtotal, deliveryType, zoneId, promo],
  );
}

/** true, когда корзина уже восстановлена из localStorage. */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}

/** Текущее время, обновляется раз в 30 с. До монтирования — null (нет расхождения с SSR). */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
