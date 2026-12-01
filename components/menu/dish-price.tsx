import { getMinPrice, hasPriceRange } from "@/lib/menu/pricing";
import type { Dish } from "@/lib/menu/types";
import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/content";

export function DishPrice({ dish, className }: { dish: Dish; className?: string }) {
  return (
    <span className={cn("font-bold text-primary-ink", className)}>
      {hasPriceRange(dish) && <span className="font-medium">{t.menu.from} </span>}
      {formatPrice(getMinPrice(dish))}
    </span>
  );
}
