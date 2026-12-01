"use client";

import { useCartStore } from "@/lib/cart/store";
import type { RepeatItem } from "./types";

/** Заказы с этого устройства — для «Повторить заказ» без регистрации. */
const HISTORY_KEY = "booz-ui-orders";
const HISTORY_LIMIT = 10;

export interface LocalOrder {
  id: string;
  number: number;
  createdAt: string;
}

export function getLocalOrders(): LocalOrder[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(data)
      ? data.filter((o): o is LocalOrder => typeof o?.id === "string" && typeof o?.number === "number")
      : [];
  } catch {
    return [];
  }
}

export function rememberOrder(order: LocalOrder): void {
  try {
    const rest = getLocalOrders().filter((o) => o.id !== order.id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify([order, ...rest].slice(0, HISTORY_LIMIT)));
  } catch {
    // хранилище недоступно — просто не запоминаем
  }
}

export async function uploadPaymentProof(orderId: string, file: File): Promise<boolean> {
  const body = new FormData();
  body.append("file", file);
  try {
    const res = await fetch(`/api/orders/${orderId}/proof`, { method: "POST", body });
    return res.ok;
  } catch {
    return false;
  }
}

/** Кладёт позиции прошлого заказа в корзину по текущим ценам. */
export async function repeatOrder(orderId: string): Promise<{ added: number; skipped: number } | null> {
  try {
    const res = await fetch(`/api/orders/${orderId}/repeat`);
    if (!res.ok) return null;
    const data = (await res.json()) as { ok: true; items: RepeatItem[]; skipped: number };
    const add = useCartStore.getState().add;
    for (const item of data.items) add(item.dish, { sizeId: item.sizeId, addonIds: item.addonIds }, item.qty);
    return { added: data.items.length, skipped: data.skipped };
  } catch {
    return null;
  }
}
