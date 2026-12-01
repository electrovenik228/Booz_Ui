"use client";

import type { CheckoutValues } from "@/lib/orders/schema";

/** Контакты и адрес запоминаются на устройстве для следующего заказа (раздел 5 ТЗ). */
const KEY = "booz-ui-customer";

const REMEMBERED = [
  "name",
  "phone",
  "deliveryType",
  "zoneId",
  "street",
  "house",
  "apartment",
  "entrance",
  "floor",
  "paymentMethod",
] as const satisfies readonly (keyof CheckoutValues)[];

export type SavedCustomer = Partial<Pick<CheckoutValues, (typeof REMEMBERED)[number]>>;

export function loadCustomer(): SavedCustomer | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const result: Record<string, string> = {};
    for (const key of REMEMBERED) {
      const value = (data as Record<string, unknown>)[key];
      if (typeof value === "string") result[key] = value;
    }
    return result as SavedCustomer;
  } catch {
    return null;
  }
}

export function saveCustomer(values: CheckoutValues): void {
  try {
    const data = Object.fromEntries(REMEMBERED.map((key) => [key, values[key]]));
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Приватный режим / запрет хранилища — просто не запоминаем.
  }
}
