"use client";

import { useRef, useState } from "react";
import { flyToCart } from "@/lib/cart/fly-to-cart";
import Image from "next/image";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityControl } from "@/components/ui/quantity-control";
import { MAX_QTY, useCartStore } from "@/lib/cart/store";
import { calcUnitPrice, getAddons, getDefaultSizeId, getSizes } from "@/lib/menu/pricing";
import type { Dish, DishOption } from "@/lib/menu/types";
import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/content";
import { DishTags } from "./dish-tags";

interface DishDetailsProps {
  dish: Dish;
  /** Вызывается после добавления в корзину (закрыть модалку / вернуться в меню). */
  onAdded?: () => void;
  /** Заголовок для модалки должен быть Dialog.Title — передаём обёртку снаружи. */
  renderTitle?: (title: React.ReactNode) => React.ReactNode;
}

export function DishDetails({ dish, onAdded, renderTitle }: DishDetailsProps) {
  const sizes = getSizes(dish);
  const addons = getAddons(dish);
  const [sizeId, setSizeId] = useState(getDefaultSizeId(dish));
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const add = useCartStore((s) => s.add);
  const imageRef = useRef<HTMLDivElement>(null);

  const total = calcUnitPrice(dish, { sizeId, addonIds }) * qty;
  const title = <span className="text-2xl md:text-3xl">{dish.name}</span>;

  const toggleAddon = (id: string) =>
    setAddonIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const handleAdd = () => {
    add(dish, { sizeId, addonIds }, qty);
    flyToCart(imageRef.current);
    onAdded?.();
  };

  return (
    <div className="flex flex-col md:grid md:grid-cols-2 md:gap-8">
      <div ref={imageRef} className="relative overflow-hidden rounded-2xl md:self-start">
        <Image
          src={dish.imageUrl}
          alt={dish.name}
          width={1200}
          height={900}
          priority
          sizes="(min-width: 768px) 480px, 100vw"
          className={cn("aspect-[4/3] w-full object-cover", !dish.isAvailable && "opacity-60 grayscale")}
        />
        <DishTags tags={dish.tags} className="absolute left-3 top-3" />
      </div>

      <div className="flex flex-col gap-5 pt-5 md:pt-0">
        <div className="space-y-2">
          {renderTitle ? renderTitle(title) : <h1>{title}</h1>}
          <p className="text-sm text-muted-foreground">
            {dish.weight}
            {dish.calories ? ` · ${t.dish.calories(dish.calories)}` : null}
          </p>
          <p className="leading-relaxed">{dish.description}</p>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{t.dish.composition}:</span> {dish.composition}
          </p>
        </div>

        {sizes.length > 0 && (
          <fieldset className="space-y-2">
            <legend className="mb-2 font-semibold">{t.dish.size}</legend>
            <div className="flex flex-wrap gap-2 rounded-xl bg-muted p-1">
              {sizes.map((option) => (
                <label
                  key={option.id}
                  className={cn(
                    "flex min-h-tap flex-1 cursor-pointer items-center justify-center rounded-lg px-3 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary",
                    sizeId === option.id ? "bg-card shadow-soft" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <input
                    type="radio"
                    name={`size-${dish.id}`}
                    value={option.id}
                    checked={sizeId === option.id}
                    onChange={() => setSizeId(option.id)}
                    className="sr-only"
                  />
                  {option.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {addons.length > 0 && (
          <fieldset>
            <legend className="mb-2 font-semibold">{t.dish.addons}</legend>
            <ul className="divide-y divide-border rounded-xl border border-border bg-card">
              {addons.map((option) => (
                <AddonRow
                  key={option.id}
                  option={option}
                  checked={addonIds.includes(option.id)}
                  onToggle={() => toggleAddon(option.id)}
                />
              ))}
            </ul>
          </fieldset>
        )}

        <div className="sticky bottom-0 -mx-1 mt-auto flex items-center gap-3 bg-card px-1 pb-1 pt-3 md:static md:bg-transparent">
          <QuantityControl
            value={qty}
            min={1}
            max={MAX_QTY}
            variant="muted"
            onDecrement={() => setQty((v) => v - 1)}
            onIncrement={() => setQty((v) => v + 1)}
          />
          <Button size="lg" className="flex-1" disabled={!dish.isAvailable} onClick={handleAdd}>
            {dish.isAvailable ? t.dish.addToCart(formatPrice(total)) : t.menu.unavailable}
          </Button>
        </div>
      </div>
    </div>
  );
}

function AddonRow({ option, checked, onToggle }: { option: DishOption; checked: boolean; onToggle: () => void }) {
  return (
    <li>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 has-[:focus-visible]:bg-muted">
        <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
        <span
          aria-hidden
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
            checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card",
          )}
        >
          {checked && <Check className="size-4" strokeWidth={3} />}
        </span>
        <span className="flex-1">{option.name}</span>
        <span className="text-sm font-semibold text-muted-foreground">+{formatPrice(option.priceDelta)}</span>
      </label>
    </li>
  );
}
