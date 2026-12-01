import type { Metadata } from "next";
import { Banknote, Clock, MapPin, Phone, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { formatPrice, toTelHref } from "@/lib/utils";
import { t } from "@/content";

export const metadata: Metadata = {
  title: t.about.title,
  description: t.about.metaDescription,
};

export default function AboutPage() {
  const { city, address, phone, hours, delivery, paymentMethods } = siteConfig;
  const mapUrl = `https://2gis.kg/bishkek/search/${encodeURIComponent(`${city}, ${address}`)}`;

  return (
    <div className="container max-w-3xl space-y-6 py-6 md:py-10">
      <h1 className="text-3xl md:text-4xl">{t.about.title}</h1>
      <p className="text-lg leading-relaxed">{t.about.intro}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <InfoCard icon={MapPin} title={t.about.addressTitle}>
          <p>
            {city}, {address}
          </p>
          <a href={toTelHref(phone)} className="flex min-h-tap items-center gap-2 font-semibold">
            <Phone className="size-4" aria-hidden />
            {phone}
          </a>
          <Button asChild variant="outline" size="sm">
            <a href={mapUrl} target="_blank" rel="noopener noreferrer">
              {t.about.openMap}
            </a>
          </Button>
        </InfoCard>

        <InfoCard icon={Clock} title={t.about.hoursTitle}>
          <p>{t.footer.hoursValue(hours.open, hours.close)}</p>
        </InfoCard>

        <InfoCard icon={Truck} title={t.about.deliveryTitle}>
          <ul className="space-y-1">
            {delivery.zones.map((zone) => (
              <li key={zone.name}>
                <span className="font-semibold">{zone.name}</span> — {t.about.zoneFee(formatPrice(zone.fee))}
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground">{t.about.minOrder(formatPrice(delivery.minOrder))}</p>
          <p className="font-semibold text-success-ink">{t.about.freeFrom(formatPrice(delivery.freeFrom))}</p>
        </InfoCard>

        <InfoCard icon={Banknote} title={t.about.paymentTitle}>
          <ul className="list-inside list-disc space-y-1">
            {paymentMethods.map((method) => (
              <li key={method}>{t.payment[method]}</li>
            ))}
          </ul>
        </InfoCard>
      </div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof MapPin;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-2xl bg-card p-5 shadow-soft">
      <h2 className="flex items-center gap-2 font-sans text-lg font-semibold">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
          <Icon className="size-5" aria-hidden />
        </span>
        {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
