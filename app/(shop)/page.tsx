import { MenuView } from "@/components/menu/menu-view";
import { PromoBanner } from "@/components/menu/promo-banner";
import { ClosedBanner } from "@/components/shop/closed-banner";
import { getMenu } from "@/lib/menu";

/** Меню из Supabase кэшируется на 60 с (ISR); админка сбрасывает кэш сразу после изменений. */
export const revalidate = 60;

export default async function HomePage() {
  const sections = await getMenu();

  return (
    <div className="container space-y-6 py-4 md:space-y-8 md:py-8">
      <ClosedBanner />
      <PromoBanner />
      <MenuView sections={sections} />
    </div>
  );
}
