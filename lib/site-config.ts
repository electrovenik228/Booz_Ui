/**
 * Данные заведения. Сейчас — тестовые значения (раздел 10 ТЗ не заполнен).
 * На этапе 4–5 часы работы, суммы и зоны переедут в таблицу `settings` и станут
 * редактируемыми из админки; здесь останутся значения по умолчанию.
 */
export const siteConfig = {
  name: "Booz Ui",
  cuisine: "Кыргызская кухня",
  city: "Бишкек",
  address: "ул. Киевская, 95", // тестовый
  phone: "+996 700 123 456", // тестовый
  whatsapp: "+996 700 123 456", // тестовый
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Время Бишкека: UTC+6 круглый год, без перехода на летнее время. */
  utcOffsetHours: 6,
  hours: { open: "10:00", close: "23:00" },
  /** Через сколько минут после заказа можно выбрать ближайший слот «ко времени». */
  scheduleLeadMinutes: 60,
  socials: {
    instagram: "https://instagram.com/", // тестовый
    telegram: "https://t.me/", // тестовый
  },
  delivery: {
    minOrder: 500,
    freeFrom: 2000,
    zones: [
      { id: "center", name: "Центр", fee: 150 },
      { id: "outskirts", name: "Окраины", fee: 250 },
    ],
  },
  paymentMethods: ["cash", "card", "qr"] as const,
} as const;

export type SiteConfig = typeof siteConfig;
export type PaymentMethod = (typeof siteConfig.paymentMethods)[number];
export type ZoneId = (typeof siteConfig.delivery.zones)[number]["id"];
