/** Промокоды: типы и расчёт скидки (общие для браузера и сервера). Данные — в promo-repository.ts. */

export interface PromoCode {
  code: string;
  type: "fixed" | "percent";
  value: number;
  validUntil: string | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

/** То, что знает браузер о применённом промокоде. */
export type AppliedPromo = Pick<PromoCode, "code" | "type" | "value">;

export type PromoError = "not_found" | "expired" | "exhausted";

export const normalizePromoCode = (code: string) => code.trim().toUpperCase();

/** Скидка в сомах, не больше суммы блюд. */
export function calcDiscount(subtotal: number, promo: AppliedPromo | null): number {
  if (!promo) return 0;
  const raw = promo.type === "percent" ? Math.round((subtotal * promo.value) / 100) : promo.value;
  return Math.min(raw, subtotal);
}
