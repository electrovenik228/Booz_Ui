import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import type { Dish, DishOption, DishTag, MenuSection } from "./types";

/**
 * Меню из Supabase. Читаем анонимным ключом: RLS сама отдаёт только
 * активные категории и видимые блюда (скрытое в админке исчезает с сайта).
 */

const DISH_COLUMNS =
  "id, category_id, name, slug, description, composition, weight, calories, price, image_url, tags, is_available, sort_order, dish_options (id, dish_id, option_group, name, price_delta, sort_order)";

interface OptionRow {
  id: string;
  dish_id: string;
  option_group: string;
  name: string;
  price_delta: number;
  sort_order: number;
}

interface DishRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  composition: string;
  weight: string;
  calories: number | null;
  price: number;
  image_url: string;
  tags: string[];
  is_available: boolean;
  sort_order: number;
  dish_options: OptionRow[] | null;
}

const toOption = (row: OptionRow): DishOption => ({
  id: row.id,
  dishId: row.dish_id,
  group: row.option_group === "size" ? "size" : "addon",
  name: row.name,
  priceDelta: row.price_delta,
});

export const toDish = (row: DishRow): Dish => ({
  id: row.id,
  categoryId: row.category_id,
  name: row.name,
  slug: row.slug,
  description: row.description,
  composition: row.composition,
  weight: row.weight,
  calories: row.calories,
  price: row.price,
  imageUrl: row.image_url,
  tags: row.tags.filter((tag): tag is DishTag => tag === "hit" || tag === "spicy" || tag === "new"),
  isAvailable: row.is_available,
  sortOrder: row.sort_order,
  options: [...(row.dish_options ?? [])].sort((a, b) => a.sort_order - b.sort_order).map(toOption),
});

function fail(what: string, error: { message: string }): never {
  throw new Error(`Supabase: не удалось загрузить ${what}: ${error.message}`);
}

export async function getMenu(): Promise<MenuSection[]> {
  const supabase = createPublicClient();
  const [categories, dishes] = await Promise.all([
    supabase.from("categories").select("id, name, slug, sort_order, is_active").order("sort_order"),
    supabase.from("dishes").select(DISH_COLUMNS).order("sort_order"),
  ]);
  if (categories.error) fail("категории", categories.error);
  if (dishes.error) fail("блюда", dishes.error);

  const allDishes = (dishes.data as DishRow[]).map(toDish);
  return categories.data
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      sortOrder: c.sort_order,
      isActive: c.is_active,
      dishes: allDishes.filter((d) => d.categoryId === c.id),
    }))
    .filter((section) => section.dishes.length > 0);
}

export async function getDishBySlug(slug: string): Promise<Dish | null> {
  const { data, error } = await createPublicClient().from("dishes").select(DISH_COLUMNS).eq("slug", slug).maybeSingle();
  if (error) fail("блюдо", error);
  return data ? toDish(data as DishRow) : null;
}

/** Для сервера заказов: блюда по id (только видимые — скрытое заказать нельзя). */
export async function getDishesByIds(ids: string[]): Promise<Map<string, Dish>> {
  const unique = [...new Set(ids)].filter(isUuid);
  if (unique.length === 0) return new Map();
  const { data, error } = await createPublicClient().from("dishes").select(DISH_COLUMNS).in("id", unique);
  if (error) fail("блюда", error);
  return new Map((data as DishRow[]).map((row) => [row.id, toDish(row)]));
}

export async function getAllDishSlugs(): Promise<string[]> {
  const { data, error } = await createPublicClient().from("dishes").select("slug");
  if (error) fail("список блюд", error);
  return data.map((d) => d.slug);
}

/** UUID в общем виде (сид использует детерминированные id без версии RFC 4122). */
export const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export type { Category, Dish, DishOption, DishTag, MenuSection } from "./types";
