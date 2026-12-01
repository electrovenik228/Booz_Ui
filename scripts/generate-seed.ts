/**
 * Генерирует supabase/seed.sql из тестовых данных (supabase/seed-data.ts и lib/site-config.ts).
 * Запуск: npm run db:seed:generate
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { siteConfig } from "../lib/site-config";
import { testCategories, testDishes, testPromoCodes } from "../supabase/seed-data";
import { ru } from "../content/ru";

/** Детерминированный UUID из строки — одинаковые id при каждом пересоздании базы. */
const uuid = (key: string) => {
  const h = createHash("md5").update(key).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
};
const q = (v: string | number | boolean | null | undefined): string =>
  v === null || v === undefined ? "null" : typeof v === "string" ? `'${v.replace(/'/g, "''")}'` : String(v);
const arr = (items: readonly string[]) => `array[${items.map(q).join(", ")}]::text[]`;
const rows = (values: string[][]) => values.map((r) => `  (${r.join(", ")})`).join(",\n");

const categoryId = new Map(testCategories.map((c) => [c.id, uuid(`category:${c.slug}`)]));

const sql = `-- Сгенерировано scripts/generate-seed.ts — не редактировать вручную.
-- Тестовые данные до получения реального меню заведения.

insert into public.categories (id, name, slug, sort_order, is_active) values
${rows(testCategories.map((c) => [q(categoryId.get(c.id)!), q(c.name), q(c.slug), q(c.sortOrder), q(c.isActive)]))};

insert into public.dishes (id, category_id, name, slug, description, composition, weight, calories, price, image_url, tags, is_available, sort_order) values
${rows(
  testDishes.map((d) => [
    q(uuid(`dish:${d.slug}`)),
    q(categoryId.get(d.categoryId)!),
    q(d.name),
    q(d.slug),
    q(d.description),
    q(d.composition),
    q(d.weight),
    q(d.calories),
    q(d.price),
    q(d.imageUrl),
    arr(d.tags),
    q(d.isAvailable),
    q(d.sortOrder),
  ]),
)};

insert into public.dish_options (id, dish_id, option_group, name, price_delta, sort_order) values
${rows(
  testDishes.flatMap((d) =>
    d.options.map((o, i) => [
      q(uuid(`option:${d.slug}:${i}`)),
      q(uuid(`dish:${d.slug}`)),
      q(o.group),
      q(o.name),
      q(o.priceDelta),
      q(i + 1),
    ]),
  ),
)};

insert into public.delivery_zones (id, name, fee, min_order, free_from, sort_order) values
${rows(
  siteConfig.delivery.zones.map((z, i) => [
    q(z.id),
    q(z.name),
    q(z.fee),
    q(siteConfig.delivery.minOrder),
    q(siteConfig.delivery.freeFrom),
    q(i + 1),
  ]),
)};

insert into public.promo_codes (code, type, value, valid_until, max_uses, used_count) values
${rows(testPromoCodes.map((p) => [q(p.code), q(p.type), q(p.value), q(p.validUntil), q(p.maxUses), q(p.usedCount)]))};

insert into public.settings (id, open_time, close_time, phone, address, banner_badge, banner_title, banner_text, min_order, free_from) values
  (1, ${q(siteConfig.hours.open)}, ${q(siteConfig.hours.close)}, ${q(siteConfig.phone)}, ${q(`${siteConfig.city}, ${siteConfig.address}`)}, ${q(ru.home.bannerBadge)}, ${q(ru.home.bannerTitle)}, ${q(ru.home.bannerText)}, ${q(siteConfig.delivery.minOrder)}, ${q(siteConfig.delivery.freeFrom)});
`;

const out = join(__dirname, "..", "supabase", "seed.sql");
writeFileSync(out, sql);
console.log(`seed.sql: ${testCategories.length} categories, ${testDishes.length} dishes, ${testPromoCodes.length} promo codes`);
