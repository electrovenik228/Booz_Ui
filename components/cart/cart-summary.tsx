import type { AppliedPromo } from "@/lib/shop/promo";
import type { DeliveryType, Totals } from "@/lib/shop/totals";
import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/content";

interface CartSummaryProps {
  totals: Totals;
  promo: AppliedPromo | null;
  deliveryType: DeliveryType;
  /** В корзине зона ещё не выбрана — показываем «от 150 сом». */
  deliveryIsEstimate?: boolean;
}

export function CartSummary({ totals, promo, deliveryType, deliveryIsEstimate = false }: CartSummaryProps) {
  const deliveryValue =
    deliveryType === "pickup"
      ? t.cart.pickup
      : totals.deliveryFee === 0
        ? t.cart.free
        : deliveryIsEstimate
          ? t.cart.deliveryFrom(formatPrice(totals.deliveryFee))
          : formatPrice(totals.deliveryFee);

  return (
    <dl className="space-y-1.5 text-sm">
      <Row label={t.cart.subtotal} value={formatPrice(totals.subtotal)} />
      {promo && totals.discount > 0 && (
        <Row label={t.cart.discount(promo.code)} value={`−${formatPrice(totals.discount)}`} valueClass="text-success-ink" />
      )}
      <Row
        label={t.cart.delivery}
        value={deliveryValue}
        valueClass={totals.deliveryFee === 0 && deliveryType === "delivery" ? "text-success-ink" : undefined}
      />
      <div className="flex items-baseline justify-between border-t border-border pt-2 text-base">
        <dt className="font-semibold">{t.cart.total}</dt>
        <dd className="font-display text-xl font-bold tabular-nums">{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold tabular-nums", valueClass)}>{value}</dd>
    </div>
  );
}
