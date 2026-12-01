"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCartCount, useCartSubtotal } from "@/lib/cart/hooks";
import { useCartUi } from "@/lib/cart/ui-store";
import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/content";

function CountBadge({ count, className }: { count: number; className?: string }) {
  const bumpKey = useCartUi((s) => s.bumpKey);
  return (
    <m.span
      key={bumpKey}
      initial={false}
      animate={bumpKey ? { scale: [1, 1.35, 1] } : undefined}
      transition={{ duration: 0.35 }}
      className={cn(
        "flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums",
        className,
      )}
    >
      {count}
    </m.span>
  );
}

/** Кнопка корзины в шапке (планшет и десктоп). */
export function HeaderCartButton() {
  const count = useCartCount();
  const subtotal = useCartSubtotal();
  const open = useCartUi((s) => s.open);

  return (
    <button
      type="button"
      onClick={open}
      data-cart-target
      aria-label={`${t.cart.open}: ${t.cart.itemsCount(count)}`}
      className="hidden min-h-tap items-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover md:flex"
    >
      <ShoppingBag className="size-5" aria-hidden />
      {count > 0 ? (
        <>
          <span className="tabular-nums">{formatPrice(subtotal)}</span>
          <CountBadge count={count} className="bg-foreground text-background" />
        </>
      ) : (
        t.cart.title
      )}
    </button>
  );
}

/** Плавающая кнопка корзины внизу экрана на мобильном. */
export function FloatingCartButton() {
  const count = useCartCount();
  const subtotal = useCartSubtotal();
  const open = useCartUi((s) => s.open);
  const pathname = usePathname();
  const visible = count > 0 && pathname !== "/checkout";

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
          className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 md:hidden"
        >
          <button
            type="button"
            onClick={open}
            data-cart-target
            aria-label={`${t.cart.open}: ${t.cart.itemsCount(count)}, ${formatPrice(subtotal)}`}
            className="flex h-14 w-full items-center gap-3 rounded-2xl bg-primary px-4 font-semibold text-primary-foreground shadow-lift active:scale-[0.98]"
          >
            <span className="relative">
              <ShoppingBag className="size-6" aria-hidden />
            </span>
            <span className="flex-1 text-left">{t.cart.title}</span>
            <span className="tabular-nums">{formatPrice(subtotal)}</span>
            <CountBadge count={count} className="bg-foreground text-background" />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
