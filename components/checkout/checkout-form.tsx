"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, Clock, CreditCard, Loader2, QrCode, Store, Truck, Upload, Zap } from "lucide-react";
import { CartSummary } from "@/components/cart/cart-summary";
import { OrderHints } from "@/components/cart/order-hints";
import { PromoInput } from "@/components/cart/promo-input";
import { Button } from "@/components/ui/button";
import { ChoiceCard } from "@/components/ui/choice-card";
import { Field, errorProps } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ClosedBanner } from "@/components/shop/closed-banner";
import { useCartHydrated, useCartSubtotal, useNow } from "@/lib/cart/hooks";
import { useCartStore } from "@/lib/cart/store";
import { loadCustomer, saveCustomer } from "@/lib/checkout/customer-storage";
import { checkoutSchema, type CheckoutValues, type OrderErrorCode, type OrderRequest } from "@/lib/orders/schema";
import { getTimeSlots, isOpenAt } from "@/lib/shop/hours";
import { formatPhoneInput } from "@/lib/shop/phone";
import { computeTotals, type Totals } from "@/lib/shop/totals";
import { siteConfig, type PaymentMethod } from "@/lib/site-config";
import { formatPrice } from "@/lib/utils";
import { t } from "@/content";
import { rememberOrder, uploadPaymentProof } from "@/lib/orders/client";

const tc = t.checkout;

const emptyValues: CheckoutValues = {
  name: "",
  phone: formatPhoneInput(""),
  deliveryType: "delivery",
  zoneId: siteConfig.delivery.zones[0].id,
  street: "",
  house: "",
  apartment: "",
  entrance: "",
  floor: "",
  comment: "",
  timing: "asap",
  scheduledAt: "",
  paymentMethod: "cash",
  website: "",
};

const paymentIcons: Record<PaymentMethod, React.ReactNode> = {
  cash: <Banknote className="size-5" />,
  card: <CreditCard className="size-5" />,
  qr: <QrCode className="size-5" />,
};

type OrderResponse =
  | { ok: true; order: { id: string | null; number: number } }
  | { ok: false; code: OrderErrorCode; totals?: Totals };

const MAX_PROOF_BYTES = 5 * 1024 * 1024;

export function CheckoutForm() {
  const hydrated = useCartHydrated();
  const items = useCartStore((s) => s.items);
  const promo = useCartStore((s) => s.promo);
  const setPromo = useCartStore((s) => s.setPromo);
  const clearCart = useCartStore((s) => s.clear);
  const subtotal = useCartSubtotal();
  const now = useNow();

  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: emptyValues,
  });
  const { register, control, handleSubmit, watch, setValue, setError, formState } = form;
  const { errors, isSubmitting } = formState;

  // Подставляем сохранённые контакты и адрес (только допустимые значения).
  useEffect(() => {
    const saved = loadCustomer();
    if (!saved) return;
    const zoneOk = siteConfig.delivery.zones.some((z) => z.id === saved.zoneId);
    const paymentOk = siteConfig.paymentMethods.some((m) => m === saved.paymentMethod);
    form.reset({
      ...emptyValues,
      ...saved,
      phone: formatPhoneInput(saved.phone ?? ""),
      zoneId: zoneOk ? saved.zoneId! : emptyValues.zoneId,
      paymentMethod: paymentOk ? saved.paymentMethod! : emptyValues.paymentMethod,
      deliveryType: saved.deliveryType === "pickup" ? "pickup" : "delivery",
    });
  }, [form]);

  const [deliveryType, zoneId, timing, paymentMethod] = watch(["deliveryType", "zoneId", "timing", "paymentMethod"]);
  const totals = useMemo(
    () => computeTotals({ subtotal, deliveryType, zoneId, promo }),
    [subtotal, deliveryType, zoneId, promo],
  );
  const displayTotal = serverTotal ?? totals.total;

  const isOpen = now ? isOpenAt(now) : true;
  const nowMinute = now ? Math.floor(now.getTime() / 60_000) : 0;
  const slots = useMemo(() => (nowMinute ? getTimeSlots(new Date(nowMinute * 60_000)) : []), [nowMinute]);

  // Закрыто — «как можно скорее» недоступно (раздел 5 ТЗ).
  useEffect(() => {
    if (!isOpen && timing === "asap") setValue("timing", "scheduled");
  }, [isOpen, timing, setValue]);

  // Корзина изменилась — серверная сумма больше не актуальна.
  useEffect(() => setServerTotal(null), [totals.total]);

  // redirecting: корзина уже очищена, но страница статуса ещё грузится — не показываем «Корзина пуста».
  if (!hydrated || redirecting) return <CheckoutSkeleton />;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-lg font-semibold">{tc.emptyCart}</p>
        <Button asChild>
          <Link href="/">{t.cart.toMenu}</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = async (values: CheckoutValues) => {
    setServerError(null);
    const body: OrderRequest = {
      ...values,
      items: items.map(({ dishId, sizeId, addonIds, qty }) => ({ dishId, sizeId, addonIds, qty })),
      promoCode: promo?.code ?? null,
      clientTotal: displayTotal,
    };

    let data: OrderResponse;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      data = (await res.json()) as OrderResponse;
    } catch {
      setServerError(tc.serverErrors.network);
      return;
    }

    if (data.ok) {
      saveCustomer(values);
      const { id, number } = data.order;
      if (!id) return; // honeypot-ответ
      // Скриншот не обязателен: если не загрузился, его можно прикрепить на странице статуса.
      if (values.paymentMethod === "qr" && proofFile) await uploadPaymentProof(id, proofFile);
      rememberOrder({ id, number, createdAt: new Date().toISOString() });
      setRedirecting(true);
      router.replace(`/order/${id}`);
      clearCart();
      return;
    }

    switch (data.code) {
      case "total_mismatch":
        if (data.totals) setServerTotal(data.totals.total);
        break;
      case "promo_invalid":
        setPromo(null);
        break;
      case "closed":
        setValue("timing", "scheduled");
        setError("scheduledAt", { message: tc.errors.slot });
        break;
      case "bad_slot":
        setValue("scheduledAt", "");
        setError("scheduledAt", { message: tc.serverErrors.bad_slot });
        break;
    }
    setServerError(tc.serverErrors[data.code]);
  };

  const onProofChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file && file.size > MAX_PROOF_BYTES) {
      setProofError(tc.qrProofTooBig);
      setProofFile(null);
      event.target.value = "";
      return;
    }
    setProofError(null);
    setProofFile(file);
  };

  const todaySlots = slots.filter((s) => s.day === "today");
  const tomorrowSlots = slots.filter((s) => s.day === "tomorrow");
  const canSubmit = totals.belowMinBy === 0 && !isSubmitting;

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px] md:items-start lg:grid-cols-[1fr_400px] lg:gap-10">
      <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <ClosedBanner />

        <Section title={tc.contacts}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={tc.name} htmlFor="name" error={errors.name?.message}>
              <Input
                id="name"
                autoComplete="name"
                placeholder={tc.namePlaceholder}
                {...register("name")}
                {...errorProps("name", errors.name?.message)}
              />
            </Field>
            <Field label={tc.phone} htmlFor="phone" error={errors.phone?.message}>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(e) => field.onChange(formatPhoneInput(e.target.value))}
                    {...errorProps("phone", errors.phone?.message)}
                  />
                )}
              />
            </Field>
          </div>
        </Section>

        <Section title={tc.obtaining}>
          <div role="radiogroup" aria-label={tc.obtaining} className="grid grid-cols-2 gap-3">
            <ChoiceCard
              value="delivery"
              checked={deliveryType === "delivery"}
              icon={<Truck className="size-5" />}
              label={tc.delivery}
              {...register("deliveryType")}
            />
            <ChoiceCard
              value="pickup"
              checked={deliveryType === "pickup"}
              icon={<Store className="size-5" />}
              label={tc.pickup}
              {...register("deliveryType")}
            />
          </div>

          {deliveryType === "delivery" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label={tc.zone} htmlFor="zoneId" className="col-span-2 sm:col-span-4">
                <Select id="zoneId" {...register("zoneId")}>
                  {siteConfig.delivery.zones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {tc.zoneOption(zone.name, totals.leftForFreeDelivery > 0 ? formatPrice(zone.fee) : t.cart.free)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={tc.street} htmlFor="street" error={errors.street?.message} className="col-span-2 sm:col-span-3">
                <Input
                  id="street"
                  autoComplete="address-line1"
                  {...register("street")}
                  {...errorProps("street", errors.street?.message)}
                />
              </Field>
              <Field label={tc.house} htmlFor="house" error={errors.house?.message}>
                <Input id="house" {...register("house")} {...errorProps("house", errors.house?.message)} />
              </Field>
              <Field label={tc.apartment} htmlFor="apartment">
                <Input id="apartment" {...register("apartment")} />
              </Field>
              <Field label={tc.entrance} htmlFor="entrance">
                <Input id="entrance" inputMode="numeric" {...register("entrance")} />
              </Field>
              <Field label={tc.floor} htmlFor="floor">
                <Input id="floor" inputMode="numeric" {...register("floor")} />
              </Field>
            </div>
          ) : (
            <p className="rounded-xl bg-muted px-4 py-3 text-sm">
              {tc.pickupFrom(`${siteConfig.city}, ${siteConfig.address}`)}
            </p>
          )}
        </Section>

        <Section title={tc.time}>
          <div role="radiogroup" aria-label={tc.time} className="grid grid-cols-2 gap-3">
            <ChoiceCard
              value="asap"
              checked={timing === "asap"}
              disabled={!isOpen}
              icon={<Zap className="size-5" />}
              label={tc.asap}
              description={!isOpen ? tc.asapClosed : undefined}
              {...register("timing")}
            />
            <ChoiceCard
              value="scheduled"
              checked={timing === "scheduled"}
              icon={<Clock className="size-5" />}
              label={tc.scheduled}
              {...register("timing")}
            />
          </div>
          {timing === "scheduled" && (
            <Field
              label={tc.scheduled}
              htmlFor="scheduledAt"
              error={errors.scheduledAt?.message}
              hint={slots.length === 0 ? tc.noSlots : undefined}
            >
              <Select
                id="scheduledAt"
                {...register("scheduledAt")}
                {...errorProps("scheduledAt", errors.scheduledAt?.message)}
              >
                <option value="">{tc.slotPlaceholder}</option>
                {todaySlots.length > 0 && (
                  <optgroup label={tc.today}>
                    {todaySlots.map((s) => (
                      <option key={s.value} value={s.value}>
                        {tc.today}, {s.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                {tomorrowSlots.length > 0 && (
                  <optgroup label={tc.tomorrow}>
                    {tomorrowSlots.map((s) => (
                      <option key={s.value} value={s.value}>
                        {tc.tomorrow}, {s.label}
                      </option>
                    ))}
                  </optgroup>
                )}
              </Select>
            </Field>
          )}
        </Section>

        <Section title={tc.payment}>
          <div role="radiogroup" aria-label={tc.payment} className="grid gap-3 sm:grid-cols-3">
            {siteConfig.paymentMethods.map((method) => (
              <ChoiceCard
                key={method}
                value={method}
                checked={paymentMethod === method}
                icon={paymentIcons[method]}
                label={t.payment[method]}
                {...register("paymentMethod")}
              />
            ))}
          </div>
          {paymentMethod === "qr" && (
            <div className="flex flex-col gap-4 rounded-xl border border-dashed border-input p-4 sm:flex-row sm:items-center">
              <div
                className="flex size-32 shrink-0 flex-col items-center justify-center gap-1 self-center rounded-xl bg-muted p-2 text-center text-xs text-muted-foreground"
                aria-label={tc.qrPlaceholder}
                role="img"
              >
                <QrCode className="size-10" aria-hidden />
                {tc.qrPlaceholder}
              </div>
              <div className="space-y-2 text-sm">
                <p>{tc.qrHint}</p>
                <p className="font-semibold">{tc.qrProof}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {/* Системная кнопка файла показывает английский текст — заменяем своей. */}
                  <label className="inline-flex min-h-tap cursor-pointer items-center gap-2 rounded-xl bg-muted px-4 font-semibold hover:bg-border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary">
                    <Upload className="size-4" aria-hidden />
                    {tc.qrProofChoose}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={onProofChange}
                      aria-label={tc.qrProof}
                      aria-describedby="proof-hint"
                      className="sr-only"
                    />
                  </label>
                  {proofFile && <span className="break-all text-success-ink">✓ {proofFile.name}</span>}
                </div>
                {proofError ? (
                  <p role="alert" className="text-destructive-ink">
                    {proofError}
                  </p>
                ) : (
                  <p id="proof-hint" className="text-muted-foreground">
                    {tc.qrProofHint}
                  </p>
                )}
              </div>
            </div>
          )}
        </Section>

        <Section title={tc.comment}>
          <Field label={tc.comment} htmlFor="comment" error={errors.comment?.message} className="[&>label]:sr-only">
            <Textarea id="comment" placeholder={tc.commentPlaceholder} rows={3} {...register("comment")} />
          </Field>
        </Section>

        {/* Honeypot: невидимое поле против спам-ботов. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Website</label>
          <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>
      </form>

      <aside className="space-y-4 rounded-2xl bg-card p-4 shadow-soft md:sticky md:top-24 md:p-6">
        <h2 className="text-xl">{tc.yourOrder}</h2>
        <ul className="space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between gap-3">
              <span>
                {item.name} <span className="text-muted-foreground">× {item.qty}</span>
                {item.optionsLabel && <span className="block text-muted-foreground">{item.optionsLabel}</span>}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{formatPrice(item.unitPrice * item.qty)}</span>
            </li>
          ))}
        </ul>
        <PromoInput />
        <OrderHints totals={totals} showFreeDelivery={deliveryType === "delivery"} />
        <CartSummary totals={totals} promo={promo} deliveryType={deliveryType} />

        {serverError && (
          <p role="alert" className="rounded-xl bg-destructive-soft px-3 py-2 text-sm font-medium text-destructive-ink">
            {serverError}
            {serverTotal !== null && ` ${t.cart.total}: ${formatPrice(serverTotal)}.`}
          </p>
        )}

        <Button type="submit" form="checkout-form" size="lg" className="w-full" disabled={!canSubmit}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden />
              {tc.submitting}
            </>
          ) : (
            tc.submit(formatPrice(displayTotal))
          )}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{tc.rememberNote}</p>
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-2xl bg-card p-4 shadow-soft md:p-6">
      <legend className="float-left mb-4 w-full font-display text-lg font-bold">{title}</legend>
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-48 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}
