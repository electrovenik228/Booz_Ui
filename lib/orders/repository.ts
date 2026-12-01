import "server-only";
import { cache } from "react";
import { isUuid } from "@/lib/menu";
import { createServiceClient } from "@/lib/supabase/server";
import type { PaymentMethod } from "@/lib/site-config";
import type { DeliveryType } from "@/lib/shop/totals";
import type { OrderItemOptions } from "./create-order";
import { isOrderStatus, type OrderStatus } from "./status";

/** Заказ для страницы статуса. Телефон маскируем: ссылку на заказ могут переслать. */
export interface CustomerOrder {
  id: string;
  number: number;
  status: OrderStatus;
  cancelReason: string | null;
  createdAt: string;
  customerName: string;
  phoneMasked: string;
  deliveryType: DeliveryType;
  address: string | null;
  apartment: string | null;
  entrance: string | null;
  floor: string | null;
  zoneId: string | null;
  scheduledAt: string | null;
  paymentMethod: PaymentMethod;
  hasPaymentProof: boolean;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  promoCode: string | null;
  items: { id: string; dishId: string | null; name: string; optionsLabel: string; qty: number; unitPrice: number }[];
}

const maskPhone = (phone: string) => phone.replace(/^(\+996)(\d{3})(\d{3})(\d{3})$/, "$1 $2 *** $4");

export const getCustomerOrder = cache(async (id: string): Promise<CustomerOrder | null> => {
  if (!isUuid(id)) return null;
  const { data: o, error } = await createServiceClient()
    .from("orders")
    .select(
      "id, number, status, cancel_reason, created_at, customer_name, phone, delivery_type, address, apartment, entrance, floor, zone_id, scheduled_at, payment_method, payment_proof_url, subtotal, delivery_fee, discount, total, promo_code, order_items (id, dish_id, dish_name, options_json, qty, unit_price)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Supabase: заказ: ${error.message}`);
  if (!o) return null;

  return {
    id: o.id,
    number: o.number,
    status: isOrderStatus(o.status) ? o.status : "new",
    cancelReason: o.cancel_reason,
    createdAt: o.created_at,
    customerName: o.customer_name,
    phoneMasked: maskPhone(o.phone),
    deliveryType: o.delivery_type === "pickup" ? "pickup" : "delivery",
    address: o.address,
    apartment: o.apartment,
    entrance: o.entrance,
    floor: o.floor,
    zoneId: o.zone_id,
    scheduledAt: o.scheduled_at,
    paymentMethod: o.payment_method as PaymentMethod,
    hasPaymentProof: Boolean(o.payment_proof_url),
    subtotal: o.subtotal,
    deliveryFee: o.delivery_fee,
    discount: o.discount,
    total: o.total,
    promoCode: o.promo_code,
    items: (o.order_items ?? []).map((i: {
      id: string;
      dish_id: string | null;
      dish_name: string;
      options_json: Partial<OrderItemOptions> | null;
      qty: number;
      unit_price: number;
    }) => ({
      id: i.id,
      dishId: i.dish_id,
      name: i.dish_name,
      optionsLabel: i.options_json?.label ?? "",
      qty: i.qty,
      unitPrice: i.unit_price,
    })),
  };
});

/** Позиции заказа с выбором опций — для «Повторить заказ». */
export async function getOrderItemsForRepeat(id: string) {
  if (!isUuid(id)) return null;
  const { data, error } = await createServiceClient()
    .from("order_items")
    .select("dish_id, options_json, qty")
    .eq("order_id", id);
  if (error) throw new Error(`Supabase: позиции заказа: ${error.message}`);
  return data.map((i) => ({
    dishId: i.dish_id as string | null,
    options: (i.options_json ?? {}) as Partial<OrderItemOptions>,
    qty: i.qty as number,
  }));
}
