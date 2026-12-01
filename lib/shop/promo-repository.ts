import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import { normalizePromoCode, type AppliedPromo, type PromoError } from "./promo";

/**
 * Проверка промокода по таблице `promo_codes` (доступна только сервисному ключу —
 * список кодов не утекает в браузер). Списание использования — в place_order.
 */
export async function findPromo(
  code: string,
  now: Date,
): Promise<{ promo: AppliedPromo } | { error: PromoError }> {
  const { data: promo, error } = await createServiceClient()
    .from("promo_codes")
    .select("code, type, value, valid_until, max_uses, used_count")
    .eq("code", normalizePromoCode(code))
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Supabase: промокод: ${error.message}`);

  if (!promo) return { error: "not_found" };
  if (promo.valid_until && new Date(promo.valid_until) < now) return { error: "expired" };
  if (promo.max_uses !== null && promo.used_count >= promo.max_uses) return { error: "exhausted" };
  return { promo: { code: promo.code, type: promo.type === "percent" ? "percent" : "fixed", value: promo.value } };
}
