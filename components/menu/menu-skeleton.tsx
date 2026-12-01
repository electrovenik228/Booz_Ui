import { Skeleton } from "@/components/ui/skeleton";

/** Скелетон меню на время загрузки. */
export function MenuSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <Skeleton className="h-12 w-full rounded-xl" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <Skeleton className="mt-6 h-7 w-40" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="space-y-3 rounded-2xl bg-card p-2 shadow-soft md:p-3">
            <Skeleton className="aspect-[4/3] w-full rounded-xl" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/3" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="size-11 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
