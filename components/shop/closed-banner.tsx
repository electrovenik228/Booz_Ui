"use client";

import { MoonStar } from "lucide-react";
import { useNow } from "@/lib/cart/hooks";
import { isOpenAt } from "@/lib/shop/hours";
import { siteConfig } from "@/lib/site-config";
import { t } from "@/content";

/** «Сейчас закрыто, принимаем заказы ко времени с 10:00» — по времени Бишкека. */
export function ClosedBanner() {
  const now = useNow();
  if (!now || isOpenAt(now)) return null;

  return (
    <div role="status" className="flex items-center gap-3 rounded-2xl bg-foreground/5 px-4 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
        <MoonStar className="size-5" aria-hidden />
      </span>
      <p className="text-sm">
        <span className="font-semibold">{t.hours.closedTitle}.</span> {t.hours.closedText(siteConfig.hours.open)}
      </p>
    </div>
  );
}
