"use client";

import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartCount, useCartTotals } from "@/lib/cart/hooks";
import { useCartStore } from "@/lib/cart/store";
import { useCartUi } from "@/lib/cart/ui-store";
import { t } from "@/content";
import { CartLine } from "./cart-line";
import { CartSummary } from "./cart-summary";
import { OrderHints } from "./order-hints";
import { PromoInput } from "./promo-input";
import { RepeatLastOrder } from "./repeat-last-order";

/** Корзина: панель справа на десктопе, шторка снизу на мобильном. */
export function CartDrawer() {
  const isOpen = useCartUi((s) => s.isOpen);
  const close = useCartUi((s) => s.close);
  const items = useCartStore((s) => s.items);
  const promo = useCartStore((s) => s.promo);
  const clear = useCartStore((s) => s.clear);
  const count = useCartCount();
  const totals = useCartTotals("delivery");

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-2xl bg-card shadow-lift outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300 md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[440px] md:rounded-none md:rounded-l-2xl md:data-[state=closed]:slide-out-to-right md:data-[state=open]:slide-in-from-right"
        >
          <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-2 md:px-6">
            <Dialog.Title className="font-display text-xl font-bold">
              {t.cart.title}
              {count > 0 && (
                <span className="ml-2 font-sans text-sm font-medium text-muted-foreground">
                  {t.cart.itemsCount(count)}
                </span>
              )}
            </Dialog.Title>
            <div className="flex items-center">
              {items.length > 0 && (
                <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={clear}>
                  {t.cart.clear}
                </Button>
              )}
              <Dialog.Close
                aria-label={t.cart.close}
                className="flex size-11 items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
          </header>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
                <ShoppingBag className="size-8" aria-hidden />
              </div>
              <p className="font-semibold">{t.cart.empty}</p>
              <p className="text-sm text-muted-foreground">{t.cart.emptyHint}</p>
              <RepeatLastOrder />
              <Button variant="secondary" onClick={close}>
                {t.cart.toMenu}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 md:px-6">
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <CartLine key={item.key} item={item} />
                  ))}
                </ul>
                <div className="space-y-4 pb-4 pt-2">
                  <PromoInput />
                  <OrderHints totals={totals} />
                </div>
              </div>

              <footer className="space-y-3 border-t border-border px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:px-6">
                <CartSummary totals={totals} promo={promo} deliveryType="delivery" deliveryIsEstimate />
                {totals.belowMinBy > 0 ? (
                  <Button size="lg" className="w-full" disabled>
                    {t.cart.checkout}
                  </Button>
                ) : (
                  <Button asChild size="lg" className="w-full">
                    <Link href="/checkout" onClick={close}>
                      {t.cart.checkout}
                    </Link>
                  </Button>
                )}
              </footer>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
