"use client";

import Image from "next/image";
import { QuantityControl } from "@/components/ui/quantity-control";
import { MAX_QTY, useCartStore, type CartItem } from "@/lib/cart/store";
import { formatPrice } from "@/lib/utils";

export function CartLine({ item }: { item: CartItem }) {
  const setQty = useCartStore((s) => s.setQty);

  return (
    <li className="flex gap-3 py-3">
      <Image
        src={item.imageUrl}
        alt={item.name}
        width={128}
        height={96}
        sizes="64px"
        className="size-16 shrink-0 rounded-xl object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-semibold leading-snug">{item.name}</p>
        {item.optionsLabel && <p className="text-sm text-muted-foreground">{item.optionsLabel}</p>}
        <div className="mt-auto flex items-center justify-between gap-2">
          <QuantityControl
            value={item.qty}
            max={MAX_QTY}
            variant="muted"
            onDecrement={() => setQty(item.key, item.qty - 1)}
            onIncrement={() => setQty(item.key, item.qty + 1)}
          />
          <span className="font-semibold tabular-nums">{formatPrice(item.unitPrice * item.qty)}</span>
        </div>
      </div>
    </li>
  );
}
