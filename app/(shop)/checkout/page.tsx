import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { t } from "@/content";

export const metadata: Metadata = {
  title: t.checkout.title,
  description: t.checkout.metaDescription,
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="container max-w-6xl py-4 md:py-8">
      <Link
        href="/"
        className="mb-2 inline-flex min-h-tap items-center gap-1 rounded-xl pr-3 font-semibold text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-5" aria-hidden />
        {t.checkout.back}
      </Link>
      <h1 className="mb-6 text-2xl md:text-3xl">{t.checkout.title}</h1>
      <CheckoutForm />
    </div>
  );
}
