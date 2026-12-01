import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { t } from "@/content";
import { cn } from "@/lib/utils";

/** Знак: юрта (боз үй) — купол, решётка-кереге и дверь. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-10", className)}>
      <rect width="40" height="40" rx="12" fill="#FF6B2C" />
      <path d="M8 21c0-6.6 5.4-11 12-11s12 4.4 12 11z" fill="#1A1A1A" />
      <circle cx="20" cy="10.5" r="2" fill="#FAFAF7" />
      <path d="M9 21h22v9H9z" fill="#FAFAF7" />
      <path d="M11 23l4 5m0-5l-4 5m8-5l-4 5m10-5l4 5m0-5l-4 5" stroke="#FF6B2C" strokeWidth="1.2" />
      <path d="M17.5 30v-5.5a2.5 2.5 0 015 0V30z" fill="#1A1A1A" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — ${t.header.homeLink}`}
      className={cn("flex min-h-tap items-center gap-2.5 rounded-xl", className)}
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold">{siteConfig.name}</span>
        <span className="text-xs text-muted-foreground">{siteConfig.cuisine}</span>
      </span>
    </Link>
  );
}
