import { MenuSkeleton } from "@/components/menu/menu-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container space-y-6 py-4 md:space-y-8 md:py-8">
      <Skeleton className="h-52 w-full rounded-2xl md:h-64" />
      <MenuSkeleton />
    </div>
  );
}
