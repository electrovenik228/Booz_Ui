"use client";

import { useEffect, useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocalOrders, repeatOrder, type LocalOrder } from "@/lib/orders/client";
import { t } from "@/content";

/** «Повторить заказ №…» в пустой корзине — по последнему заказу с этого устройства. */
export function RepeatLastOrder() {
  const [last, setLast] = useState<LocalOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => setLast(getLocalOrders()[0] ?? null), []);
  if (!last) return null;

  const onClick = async () => {
    setLoading(true);
    const result = await repeatOrder(last.id);
    setLoading(false);
    setFailed(!result || result.added === 0);
  };

  return (
    <div className="space-y-1">
      <Button onClick={onClick} disabled={loading}>
        {loading ? <Loader2 className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />}
        {t.order.repeatLast(last.number)}
      </Button>
      {failed && (
        <p role="alert" className="text-sm text-destructive-ink">
          {t.order.repeatFailed}
        </p>
      )}
    </div>
  );
}
