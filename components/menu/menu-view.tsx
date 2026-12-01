"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import type { Dish, MenuSection } from "@/lib/menu/types";
import { t } from "@/content";
import { CategoryTabs, type TabItem } from "./category-tabs";
import { DishCard } from "./dish-card";
import { MenuSearch } from "./menu-search";

const POPULAR_ID = "cat-popular";
const sectionId = (slug: string) => `cat-${slug}`;
const normalize = (s: string) => s.toLowerCase().replace(/ё/g, "е").trim();

export function MenuView({ sections }: { sections: MenuSection[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const q = normalize(deferredQuery);

  const popular = useMemo(
    () => sections.flatMap((s) => s.dishes).filter((d) => d.tags.includes("hit") && d.isAvailable),
    [sections],
  );

  const visibleSections = useMemo(
    () =>
      q
        ? sections
            .map((s) => ({ ...s, dishes: s.dishes.filter((d) => normalize(d.name).includes(q)) }))
            .filter((s) => s.dishes.length > 0)
        : sections,
    [sections, q],
  );

  const showPopular = !q && popular.length > 0;

  const tabs: TabItem[] = useMemo(
    () => [
      ...(showPopular ? [{ id: POPULAR_ID, label: t.menu.popular }] : []),
      ...visibleSections.map((s) => ({ id: sectionId(s.slug), label: s.name })),
    ],
    [showPopular, visibleSections],
  );

  return (
    <div className="space-y-2">
      <MenuSearch value={query} onChange={setQuery} />
      <CategoryTabs items={tabs} />

      {showPopular && (
        <section id={POPULAR_ID} aria-labelledby={`${POPULAR_ID}-title`} className="scroll-mt-36 pt-4 md:scroll-mt-40">
          <SectionTitle id={`${POPULAR_ID}-title`}>{t.menu.popular}</SectionTitle>
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:-mx-6 md:scroll-px-6 md:gap-5 md:px-6">
            {popular.map((dish, i) => (
              <li
                key={dish.id}
                className="w-[62%] shrink-0 snap-start sm:w-[40%] md:w-[calc(33.333%-13.34px)] lg:w-[calc(25%-15px)]"
              >
                <DishCard dish={dish} priority={i < 2} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {visibleSections.map((section) => (
        <section
          key={section.id}
          id={sectionId(section.slug)}
          aria-labelledby={`${sectionId(section.slug)}-title`}
          className="scroll-mt-36 pt-4 md:scroll-mt-40"
        >
          <SectionTitle id={`${sectionId(section.slug)}-title`}>{section.name}</SectionTitle>
          <DishGrid dishes={section.dishes} />
        </section>
      ))}

      {q && visibleSections.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <SearchX className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-semibold">{t.menu.nothingFound(deferredQuery.trim())}</p>
          <p className="text-sm text-muted-foreground">{t.menu.nothingFoundHint}</p>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-4 text-xl md:text-2xl">
      {children}
    </h2>
  );
}

function DishGrid({ dishes }: { dishes: Dish[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {dishes.map((dish) => (
        <li key={dish.id} className="flex">
          <DishCard dish={dish} className="w-full" />
        </li>
      ))}
    </ul>
  );
}
