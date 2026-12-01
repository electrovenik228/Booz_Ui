import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { InstagramIcon, TelegramIcon, WhatsappIcon } from "./social-icons";
import { siteConfig } from "@/lib/site-config";
import { toTelHref } from "@/lib/utils";
import { t } from "@/content";

const socialLinks = [
  { href: siteConfig.socials.instagram, label: t.socials.instagram, Icon: InstagramIcon },
  { href: siteConfig.socials.telegram, label: t.socials.telegram, Icon: TelegramIcon },
  {
    href: `https://wa.me/${siteConfig.whatsapp.replace(/\D/g, "")}`,
    label: t.socials.whatsapp,
    Icon: WhatsappIcon,
  },
];

export function Footer() {
  const { hours, address, city, phone, name } = siteConfig;

  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <Link
            href="/about"
            className="inline-flex min-h-tap items-center text-sm font-medium text-primary-ink underline-offset-4 hover:underline"
          >
            {t.footer.about}
          </Link>
        </div>

        <FooterBlock title={t.footer.hoursTitle}>
          <p className="flex items-center gap-2">
            <Clock className="size-4 shrink-0" aria-hidden />
            {t.footer.hoursValue(hours.open, hours.close)}
          </p>
        </FooterBlock>

        <FooterBlock title={t.footer.contactsTitle}>
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {city}, {address}
          </p>
          <a href={toTelHref(phone)} className="flex min-h-tap items-center gap-2 font-semibold text-foreground">
            <Phone className="size-4 shrink-0" aria-hidden />
            {phone}
          </a>
        </FooterBlock>

        <FooterBlock title={t.footer.socialsTitle}>
          <ul className="flex gap-2">
            {socialLinks.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground transition-colors hover:bg-primary-soft hover:text-primary-ink"
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </FooterBlock>
      </div>

      {/* pb-24 на мобильном: место под плавающую кнопку корзины */}
      <div className="border-t border-border pb-24 md:pb-0">
        <p className="container py-4 text-xs text-muted-foreground">
          {t.footer.rights(new Date().getFullYear(), name)}
        </p>
      </div>
    </footer>
  );
}

function FooterBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 text-sm text-muted-foreground">
      <h2 className="font-sans text-sm font-semibold uppercase tracking-wide text-foreground">{title}</h2>
      {children}
    </div>
  );
}
