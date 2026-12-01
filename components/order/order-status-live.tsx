"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChefHat, CircleCheckBig, Clock3, PackageCheck, Truck, XCircle } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/browser";
import { STATUS_STEPS, isOrderStatus, stepIndex, type OrderStatus } from "@/lib/orders/status";
import type { DeliveryType } from "@/lib/shop/totals";
import { cn } from "@/lib/utils";
import { t } from "@/content";

interface Props {
  orderId: string;
  initialStatus: OrderStatus;
  initialCancelReason: string | null;
  deliveryType: DeliveryType;
}

const stepIcons = { accepted: CircleCheckBig, cooking: ChefHat, on_the_way: Truck, delivered: PackageCheck } as const;

function stepLabel(step: (typeof STATUS_STEPS)[number], deliveryType: DeliveryType): string {
  if (deliveryType === "pickup" && (step === "on_the_way" || step === "delivered")) return t.order.pickupStatuses[step];
  return t.order.statuses[step];
}

/** Шкала статусов. Обновляется сама через Supabase Realtime (таблица order_tracking). */
export function OrderStatusLive({ orderId, initialStatus, initialCancelReason, deliveryType }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [cancelReason, setCancelReason] = useState(initialCancelReason);

  // Свежие данные с сервера (router.refresh) тоже обновляют шкалу.
  useEffect(() => {
    setStatus(initialStatus);
    setCancelReason(initialCancelReason);
  }, [initialStatus, initialCancelReason]);

  useEffect(() => {
    const supabase = getBrowserClient();
    const channel = supabase
      .channel(`order-${orderId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "order_tracking", filter: `id=eq.${orderId}` },
        (payload) => {
          const row = payload.new as { status?: unknown; cancel_reason?: string | null };
          if (isOrderStatus(row.status)) {
            setStatus(row.status);
            setCancelReason(row.cancel_reason ?? null);
          }
        },
      )
      .subscribe();

    // Вернулись во вкладку (телефон «спал», сокет мог отвалиться) — перечитываем с сервера.
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [orderId, router]);

  if (status === "cancelled") {
    return (
      <div role="status" className="flex gap-3 rounded-2xl bg-destructive-soft p-4 text-destructive-ink">
        <XCircle className="size-6 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">{t.order.cancelled}</p>
          {cancelReason && <p className="text-sm">{t.order.cancelReason(cancelReason)}</p>}
        </div>
      </div>
    );
  }

  const current = stepIndex(status);

  return (
    <div className="space-y-4">
      {status === "new" && (
        <div role="status" className="flex gap-3 rounded-2xl bg-primary-soft p-4">
          <Clock3 className="size-6 shrink-0 animate-pulse text-primary-ink" aria-hidden />
          <div>
            <p className="font-semibold">{t.order.waiting}</p>
            <p className="text-sm text-muted-foreground">{t.order.waitingHint}</p>
          </div>
        </div>
      )}

      <ol aria-live="polite" className="grid grid-cols-4 gap-1">
        {STATUS_STEPS.map((step, i) => {
          const Icon = stepIcons[step];
          const done = i < current || (i === current && step === "delivered");
          const active = i === current && step !== "delivered";
          return (
            <li key={step} className="flex flex-col items-center gap-2 text-center" aria-current={active ? "step" : undefined}>
              <div className="relative flex w-full items-center justify-center">
                {i > 0 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute right-1/2 top-1/2 h-1 w-full -translate-y-1/2 rounded-full transition-colors duration-500",
                      i <= current ? "bg-success" : "bg-muted",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative flex size-11 items-center justify-center rounded-full transition-colors duration-500",
                    done && "bg-success text-white",
                    active && "bg-primary text-primary-foreground ring-4 ring-primary/25",
                    !done && !active && "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-5" aria-hidden /> : <Icon className="size-5" aria-hidden />}
                </span>
              </div>
              <span className={cn("text-xs font-semibold sm:text-sm", !done && !active && "text-muted-foreground")}>
                {stepLabel(step, deliveryType)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span className="size-2 animate-pulse rounded-full bg-success" aria-hidden />
        {t.order.live}
      </p>
    </div>
  );
}
