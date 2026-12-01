import { AlertCircle, Truck } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import type { Totals } from "@/lib/shop/totals";
import { formatPrice } from "@/lib/utils";
import { t } from "@/content";

/** Подсказки о минимальной сумме и бесплатной доставке. */
export function OrderHints({ totals, showFreeDelivery = true }: { totals: Totals; showFreeDelivery?: boolean }) {
  const { freeFrom } = siteConfig.delivery;
  const progress = Math.min(100, Math.round((totals.subtotal / freeFrom) * 100));

  return (
    <div className="space-y-2">
      {totals.belowMinBy > 0 && (
        <p className="flex items-start gap-2 rounded-xl bg-primary-soft px-3 py-2 text-sm font-medium text-primary-ink">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t.cart.minOrder(formatPrice(totals.belowMinBy), formatPrice(totals.minOrder))}
        </p>
      )}
      {showFreeDelivery && (
        <div className="space-y-1.5">
          <p className="flex items-center gap-2 text-sm">
            <Truck className="size-4 shrink-0 text-success-ink" aria-hidden />
            {totals.leftForFreeDelivery > 0
              ? t.cart.leftForFree(formatPrice(totals.leftForFreeDelivery))
              : t.cart.freeReached}
          </p>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={t.cart.leftForFree(formatPrice(totals.leftForFreeDelivery))}
          >
            <div className="h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
