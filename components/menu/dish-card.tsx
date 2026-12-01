import Image from "next/image";
import Link from "next/link";
import type { Dish } from "@/lib/menu/types";
import { cn } from "@/lib/utils";
import { AddToCartControl } from "./add-to-cart-control";
import { DishPrice } from "./dish-price";
import { DishTags } from "./dish-tags";

interface DishCardProps {
  dish: Dish;
  priority?: boolean;
  className?: string;
}

export function DishCard({ dish, priority = false, className }: DishCardProps) {
  const href = `/dish/${dish.slug}`;

  return (
    <article
      className={cn(
        "group flex flex-col rounded-2xl bg-card p-2 shadow-soft transition-shadow hover:shadow-lift md:p-3",
        className,
      )}
    >
      <Link href={href} scroll={false} className="relative block overflow-hidden rounded-xl" tabIndex={-1}>
        <Image
          src={dish.imageUrl}
          alt={dish.name}
          width={600}
          height={450}
          priority={priority}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          className={cn(
            "aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105",
            !dish.isAvailable && "opacity-60 grayscale",
          )}
        />
        <DishTags tags={dish.tags} className="absolute left-2 top-2" />
      </Link>

      <div className="flex flex-1 flex-col gap-1 px-1 pt-2.5">
        <h3 className="font-sans text-[15px] font-semibold leading-snug md:text-base">
          <Link href={href} scroll={false} className="rounded hover:text-primary-ink">
            {dish.name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">{dish.weight}</p>

        <div className="mt-auto flex min-h-tap flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-2">
          <DishPrice dish={dish} className={cn("text-[15px] md:text-base", !dish.isAvailable && "text-muted-foreground")} />
          <AddToCartControl dish={dish} />
        </div>
      </div>
    </article>
  );
}
