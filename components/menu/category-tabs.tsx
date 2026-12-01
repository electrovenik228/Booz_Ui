"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { t } from "@/content";

export interface TabItem {
  id: string;
  label: string;
}

/** Липкие вкладки категорий: клик прокручивает к блоку, при прокрутке подсвечивается текущий. */
export function CategoryTabs({ items }: { items: TabItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Scroll-spy: активна последняя секция, верх которой уже ушёл под панель вкладок.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = (barRef.current?.getBoundingClientRect().bottom ?? 0) + 24;
      let current = items[0]?.id;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  // Держим активную вкладку в видимой части горизонтального списка.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>(`[data-tab="${activeId}"]`);
    if (!list || !tab) return;
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [activeId]);

  const handleClick = useCallback((event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    setActiveId(id);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  if (items.length === 0) return null;

  return (
    <div ref={barRef} className="sticky top-16 z-30 -mx-4 bg-background/95 px-4 py-2 backdrop-blur-md md:top-20 md:-mx-6 md:px-6">
      <nav aria-label={t.menu.navLabel}>
        <ul ref={listRef} className="no-scrollbar flex gap-2 overflow-x-auto">
          {items.map(({ id, label }) => {
            const active = id === activeId;
            return (
              <li key={id} data-tab={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  onClick={(e) => handleClick(e, id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex min-h-tap items-center rounded-full px-4 text-sm font-semibold transition-colors",
                    active ? "bg-foreground text-background" : "bg-card text-foreground shadow-soft hover:bg-muted",
                  )}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
