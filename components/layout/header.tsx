import { Clock, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { HeaderCartButton } from "@/components/cart/cart-buttons";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { toTelHref } from "@/lib/utils";
import { t } from "@/content";

export function Header() {
  const { hours, address, city, phone } = siteConfig;

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-4 md:h-20">
        <Logo />

        <div className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 text-primary-ink" aria-hidden />
            {city}, {address}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4 text-primary-ink" aria-hidden />
            {t.header.deliveryHours(hours.open, hours.close)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={toTelHref(phone)}
            className="hidden min-h-tap items-center gap-2 rounded-xl px-3 font-semibold hover:bg-muted md:flex"
          >
            <Phone className="size-4 text-primary-ink" aria-hidden />
            {phone}
          </a>
          <Button asChild variant="secondary" size="icon" className="md:hidden">
            <a href={toTelHref(phone)} aria-label={`${t.header.call}: ${phone}`}>
              <Phone />
            </a>
          </Button>
          <HeaderCartButton />
        </div>
      </div>
    </header>
  );
}
