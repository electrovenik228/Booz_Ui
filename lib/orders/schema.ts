import { z } from "zod";
import { isValidPhone } from "@/lib/shop/phone";
import { siteConfig } from "@/lib/site-config";
import { t } from "@/content";

const e = t.checkout.errors;
const optional = (max: number) => z.string().trim().max(max, e.tooLong);

/** Поля формы оформления (общие для браузера и сервера). */
const checkoutFields = z.object({
  name: z.string().trim().min(2, e.name).max(60, e.tooLong),
  phone: z.string().refine(isValidPhone, e.phone),
  deliveryType: z.enum(["delivery", "pickup"]),
  zoneId: z.enum(siteConfig.delivery.zones.map((zone) => zone.id) as [string, ...string[]]),
  street: optional(120),
  house: optional(20),
  apartment: optional(10),
  entrance: optional(10),
  floor: optional(10),
  comment: optional(500),
  timing: z.enum(["asap", "scheduled"]),
  scheduledAt: z.string().max(40),
  paymentMethod: z.enum(siteConfig.paymentMethods),
  /** Honeypot: скрытое поле, которое заполняют только боты. */
  website: z.string().max(200).optional(),
});

function refineCheckout(v: z.infer<typeof checkoutFields>, ctx: z.RefinementCtx) {
  if (v.deliveryType === "delivery") {
    if (v.street.length < 2) ctx.addIssue({ code: "custom", path: ["street"], message: e.street });
    if (!v.house) ctx.addIssue({ code: "custom", path: ["house"], message: e.house });
  }
  if (v.timing === "scheduled" && !v.scheduledAt) {
    ctx.addIssue({ code: "custom", path: ["scheduledAt"], message: e.slot });
  }
}

export const checkoutSchema = checkoutFields.superRefine(refineCheckout);
export type CheckoutValues = z.infer<typeof checkoutFields>;

export const orderItemSchema = z.object({
  dishId: z.string().max(64),
  sizeId: z.string().max(64).nullable(),
  addonIds: z.array(z.string().max(64)).max(20),
  qty: z.number().int().min(1).max(50),
});
export type OrderItemInput = z.infer<typeof orderItemSchema>;

/** Тело запроса POST /api/orders. */
export const orderRequestSchema = checkoutFields
  .extend({
    items: z.array(orderItemSchema).min(1).max(50),
    promoCode: z.string().max(32).nullable(),
    /** Сумма, которую видел клиент: сервер сверяет её со своим расчётом. */
    clientTotal: z.number().int().nonnegative(),
  })
  .superRefine(refineCheckout);
export type OrderRequest = z.infer<typeof orderRequestSchema>;

/** Коды ошибок оформления, которые понимает клиент. */
export type OrderErrorCode =
  | "invalid"
  | "rate_limited"
  | "dish_unavailable"
  | "promo_invalid"
  | "min_order"
  | "closed"
  | "bad_slot"
  | "total_mismatch"
  | "server_error";
