/** Статусы заказа (раздел 7 ТЗ) — общие для сайта, админки и бота. */
export const ORDER_STATUSES = ["new", "accepted", "cooking", "on_the_way", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Шкала для клиента: Принят → Готовится → В пути → Доставлен. */
export const STATUS_STEPS = ["accepted", "cooking", "on_the_way", "delivered"] as const satisfies readonly OrderStatus[];

export const isOrderStatus = (value: unknown): value is OrderStatus =>
  typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);

/** Индекс шага на шкале; для `new` — -1 (ещё не принят). */
export const stepIndex = (status: OrderStatus): number =>
  (STATUS_STEPS as readonly OrderStatus[]).indexOf(status);
