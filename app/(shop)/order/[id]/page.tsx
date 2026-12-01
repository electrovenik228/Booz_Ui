import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { CartSummary } from "@/components/cart/cart-summary";
import { OrderActions, ProofUpload } from "@/components/order/order-actions";
import { OrderStatusLive } from "@/components/order/order-status-live";
import { getCustomerOrder } from "@/lib/orders/repository";
import { formatLocalTime } from "@/lib/shop/hours";
import type { Totals } from "@/lib/shop/totals";
import { siteConfig } from "@/lib/site-config";
import { formatPrice } from "@/lib/utils";
import { t } from "@/content";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const order = await getCustomerOrder((await params).id);
  return {
    title: order ? t.order.metaTitle(order.number) : t.order.notFound,
    robots: { index: false, follow: false },
  };
}

export default async function OrderPage({ params }: Props) {
  const order = await getCustomerOrder((await params).id);
  if (!order) notFound();

  const totals: Totals = {
    subtotal: order.subtotal,
    discount: order.discount,
    deliveryFee: order.deliveryFee,
    total: order.total,
    minOrder: 0,
    belowMinBy: 0,
    leftForFreeDelivery: 0,
  };
  const promo = order.promoCode ? { code: order.promoCode, type: "fixed" as const, value: order.discount } : null;
  const zone = siteConfig.delivery.zones.find((z) => z.id === order.zoneId);
  const addressExtra = t.order.addressExtra(order.apartment, order.entrance, order.floor);

  return (
    <div className="container max-w-2xl space-y-4 py-4 md:py-8">
      <Link
        href="/"
        className="inline-flex min-h-tap items-center gap-1 rounded-xl pr-3 font-semibold text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-5" aria-hidden />
        {t.order.toMenu}
      </Link>

      <section className="space-y-5 rounded-2xl bg-card p-4 shadow-soft md:p-6">
        <div>
          <h1 className="text-2xl md:text-3xl">{t.order.title(order.number)}</h1>
          <p className="text-sm text-muted-foreground">{t.order.createdAt(formatLocalTime(order.createdAt))}</p>
        </div>
        <OrderStatusLive
          orderId={order.id}
          initialStatus={order.status}
          initialCancelReason={order.cancelReason}
          deliveryType={order.deliveryType}
        />
      </section>

      <section className="space-y-4 rounded-2xl bg-card p-4 shadow-soft md:p-6">
        <h2 className="text-lg">{t.order.details}</h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <Detail label={t.order.customer}>
            {order.customerName}, {order.phoneMasked}
          </Detail>
          <Detail label={order.deliveryType === "delivery" ? t.order.deliveryTo : t.order.pickupAt}>
            {order.deliveryType === "delivery" ? (
              <>
                {order.address}
                {addressExtra && `, ${addressExtra}`}
                {zone && <span className="block text-muted-foreground">{zone.name}</span>}
              </>
            ) : (
              `${siteConfig.city}, ${siteConfig.address}`
            )}
          </Detail>
          <Detail label={t.order.time}>
            {order.scheduledAt ? t.order.scheduled(formatLocalTime(order.scheduledAt)) : t.order.asap}
          </Detail>
          <Detail label={t.order.payment}>{t.payment[order.paymentMethod]}</Detail>
        </dl>
        {order.paymentMethod === "qr" && order.status !== "cancelled" && (
          <div className="space-y-2 border-t border-border pt-4">
            <h3 className="font-sans text-sm font-semibold">{t.order.proofTitle}</h3>
            <ProofUpload orderId={order.id} attached={order.hasPaymentProof} />
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl bg-card p-4 shadow-soft md:p-6">
        <h2 className="text-lg">{t.order.items}</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span>
                {item.name} <span className="text-muted-foreground">× {item.qty}</span>
                {item.optionsLabel && <span className="block text-muted-foreground">{item.optionsLabel}</span>}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{formatPrice(item.unitPrice * item.qty)}</span>
            </li>
          ))}
        </ul>
        <CartSummary totals={totals} promo={promo} deliveryType={order.deliveryType} />
      </section>

      <OrderActions orderId={order.id} />
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
