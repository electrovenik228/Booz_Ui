/** Типы меню. Поля повторяют таблицы Supabase из раздела 7 ТЗ (в camelCase). */

export type DishTag = "hit" | "spicy" | "new";

export type OptionGroup = "size" | "addon";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
}

export interface DishOption {
  id: string;
  dishId: string;
  group: OptionGroup;
  name: string;
  priceDelta: number;
}

export interface Dish {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  composition: string;
  weight: string;
  calories: number | null;
  price: number;
  imageUrl: string;
  tags: DishTag[];
  isAvailable: boolean;
  sortOrder: number;
  options: DishOption[];
}

export interface MenuSection extends Category {
  dishes: Dish[];
}
