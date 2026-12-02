import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/content";

export function NotFoundMessage() {
  return (
    <div className="container flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
        <SearchX className="size-8" aria-hidden />
      </div>
      <h1 className="text-2xl md:text-3xl">{t.notFound.title}</h1>
      <p className="text-muted-foreground">{t.notFound.text}</p>
      <Button asChild size="lg">
        <Link href="/">{t.notFound.toMenu}</Link>
      </Button>
    </div>
  );
}
