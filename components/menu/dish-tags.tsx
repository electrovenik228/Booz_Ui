import { Flame, Sparkles, Star } from "lucide-react";
import type { DishTag } from "@/lib/menu/types";
import { cn } from "@/lib/utils";
import { t } from "@/content";

const tagStyle: Record<DishTag, { className: string; Icon: typeof Star }> = {
  hit: { className: "bg-primary text-primary-foreground", Icon: Star },
  spicy: { className: "bg-destructive-soft text-destructive-ink", Icon: Flame },
  new: { className: "bg-success-soft text-success-ink", Icon: Sparkles },
};

export function DishTags({ tags, className }: { tags: DishTag[]; className?: string }) {
  if (!tags.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) => {
        const { className: tagClass, Icon } = tagStyle[tag];
        return (
          <li
            key={tag}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shadow-sm",
              tagClass,
            )}
          >
            <Icon className="size-3" aria-hidden />
            {t.menu.tags[tag]}
          </li>
        );
      })}
    </ul>
  );
}
