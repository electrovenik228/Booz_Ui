"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { Dish } from "@/lib/menu/types";
import { t } from "@/content";
import { DishDetails } from "./dish-details";

/**
 * Модальное окно блюда поверх меню (перехваченный маршрут /dish/[slug]).
 * На мобильном — шторка снизу, на десктопе — окно по центру.
 */
export function DishModal({ dish }: { dish: Dish }) {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => router.back();

  return (
    <Dialog.Root defaultOpen onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          // Фокус — на кнопку закрытия, без прокрутки шторки к первому полю формы.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeRef.current?.focus({ preventScroll: true });
          }}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-card px-4 pb-4 shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300 md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-[min(920px,calc(100vw-48px))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:px-6 md:pb-6 md:data-[state=open]:fade-in-0 md:data-[state=open]:zoom-in-95 md:data-[state=open]:slide-in-from-bottom-0"
        >
          {/* Липкая полоса высотой 0: кнопка «×» остаётся видна при прокрутке шторки. */}
          <div className="sticky top-0 z-10 flex h-0 justify-end">
            <Dialog.Close
              ref={closeRef}
              aria-label={t.dish.close}
              className="-mr-1 mt-3 flex size-11 items-center justify-center rounded-full bg-card/90 shadow-soft backdrop-blur hover:bg-muted md:-mr-2 md:mt-4"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="mx-auto my-2 h-1.5 w-10 rounded-full bg-border md:hidden" aria-hidden />
          <div className="md:pt-6">
            <DishDetails
              dish={dish}
              onAdded={close}
              renderTitle={(title) => <Dialog.Title className="font-display font-bold md:pr-12">{title}</Dialog.Title>}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
