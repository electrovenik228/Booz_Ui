import { notFound } from "next/navigation";
import { DishModal } from "@/components/menu/dish-modal";
import { getAllDishSlugs, getDishBySlug } from "@/lib/menu";

/** Меню из Supabase кэшируется на 60 с (ISR); админка сбрасывает кэш сразу после изменений. */
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getAllDishSlugs()).map((slug) => ({ slug }));
}

export default async function DishModalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dish = await getDishBySlug(slug);
  if (!dish) notFound();
  return <DishModal key={dish.id} dish={dish} />;
}
