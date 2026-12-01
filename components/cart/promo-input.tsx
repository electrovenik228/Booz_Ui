"use client";

import { useState } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/lib/cart/store";
import type { AppliedPromo } from "@/lib/shop/promo";
import { formatPrice } from "@/lib/utils";
import { t } from "@/content";

type PromoErrorKey = keyof typeof t.cart.promoErrors;

export function PromoInput() {
  const promo = useCartStore((s) => s.promo);
  const setPromo = useCartStore((s) => s.setPromo);
  const [code, setCode] = useState("");
  const [error, setError] = useState<PromoErrorKey | null>(null);
  const [loading, setLoading] = useState(false);

  if (promo) {
    const value = promo.type === "percent" ? `${promo.value}%` : formatPrice(promo.value);
    return (
      <div className="flex min-h-tap items-center justify-between gap-2 rounded-xl bg-success-soft pl-3 text-sm font-semibold text-success-ink">
        <span className="flex items-center gap-2">
          <Tag className="size-4" aria-hidden />
          {t.cart.promoApplied(promo.code, value)}
        </span>
        <button
          type="button"
          onClick={() => setPromo(null)}
          aria-label={t.cart.promoRemove}
          className="flex size-11 items-center justify-center rounded-xl hover:bg-black/5"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  const apply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { ok: true; promo: AppliedPromo } | { ok: false; error: PromoErrorKey };
      if (data.ok) {
        setPromo(data.promo);
        setCode("");
      } else {
        setError(data.error in t.cart.promoErrors ? data.error : "not_found");
      }
    } catch {
      setError("network");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={apply} className="space-y-1.5">
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder={t.cart.promoPlaceholder}
          aria-label={t.cart.promoLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "promo-error" : undefined}
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={32}
          className="flex-1 uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="secondary" disabled={loading || !code.trim()}>
          {loading ? <Loader2 className="animate-spin" aria-hidden /> : t.cart.promoApply}
        </Button>
      </div>
      {error && (
        <p id="promo-error" role="alert" className="text-sm text-destructive-ink">
          {t.cart.promoErrors[error]}
        </p>
      )}
    </form>
  );
}
