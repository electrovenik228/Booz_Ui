import { NotFoundMessage } from "@/components/layout/not-found-message";

/** 404 внутри витрины (несуществующий заказ или блюдо) — с шапкой и подвалом из layout. */
export default function ShopNotFound() {
  return <NotFoundMessage />;
}
