import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { DishPageDetails } from "@/components/menu/dish-page-details";
import { getAllDishSlugs, getDishBySlug } from "@/lib/menu";
import { getMinPrice } from "@/lib/menu/pricing";
import { formatPrice } from "@/lib/utils";
import { t } from "@/content";

type Props = { params: Promise<{ slug: string }> };

/** Меню из Supabase кэшируется на 60 с (ISR); админка сбрасывает кэш сразу после изменений. */
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getAllDishSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dish = await getDishBySlug((await params).slug);
  if (!dish) return { title: t.dish.notFound };
  const description = `${dish.description} ${dish.weight}, ${formatPrice(getMinPrice(dish))}.`;
  return {
    title: dish.name,
    description,
    openGraph: { title: dish.name, description, images: [{ url: dish.imageUrl, width: 1200, height: 900 }] },
  };
}

export default async function DishPage({ params }: Props) {
  const dish = await getDishBySlug((await params).slug);
  if (!dish) notFound();

  return (
    <div className="container max-w-5xl py-4 md:py-8">
      <Link
        href="/"
        className="mb-3 inline-flex min-h-tap items-center gap-1 rounded-xl pr-3 font-semibold text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-5" aria-hidden />
        {t.dish.backToMenu}
      </Link>
      <div className="rounded-2xl bg-card p-4 shadow-soft md:p-6">
        <DishPageDetails dish={dish} />
      </div>
    </div>
  );
}
