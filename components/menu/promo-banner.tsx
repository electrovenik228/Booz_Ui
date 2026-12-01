import { t } from "@/content";

/** Баннер акции. На этапе 5 текст будет браться из настроек админки. */
export function PromoBanner() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-foreground px-6 py-7 text-background md:px-10 md:py-12">
      <div
        className="absolute -right-14 -top-14 size-32 rounded-full bg-primary/90 md:-right-10 md:-top-10 md:size-72"
        aria-hidden
      />
      <div className="relative max-w-lg space-y-3">
        <p className="inline-flex rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
          {t.home.bannerBadge}
        </p>
        <h1 className="text-2xl md:text-4xl">{t.home.bannerTitle}</h1>
        <p className="text-background/80">{t.home.bannerText}</p>
      </div>
    </section>
  );
}
