import type { Category, Dish, DishOption, DishTag } from "../lib/menu/types";

/** Тестовое меню (до получения реального меню заведения). Источник для supabase/seed.sql — см. scripts/generate-seed.ts. */

export const testCategories: Category[] = [
  { id: "c1", name: "Горячее", slug: "hot", sortOrder: 1, isActive: true },
  { id: "c2", name: "Супы", slug: "soups", sortOrder: 2, isActive: true },
  { id: "c3", name: "Манты и выпечка", slug: "dough", sortOrder: 3, isActive: true },
  { id: "c4", name: "Салаты", slug: "salads", sortOrder: 4, isActive: true },
  { id: "c5", name: "Напитки", slug: "drinks", sortOrder: 5, isActive: true },
];

type OptionSeed = [group: DishOption["group"], name: string, priceDelta: number];

interface DishSeed {
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  composition: string;
  weight: string;
  calories?: number;
  price: number;
  tags?: DishTag[];
  isAvailable?: boolean;
  options?: OptionSeed[];
}

const seeds: DishSeed[] = [
  {
    categoryId: "c1",
    name: "Бешбармак",
    slug: "beshbarmak",
    description: "Тонкая домашняя лапша с отварной говядиной и луком в бульоне — главное блюдо праздничного дастархана.",
    composition: "Говядина, домашняя лапша, лук, бульон, специи",
    weight: "400 г",
    calories: 720,
    price: 520,
    tags: ["hit"],
    options: [
      ["size", "Стандарт · 400 г", 0],
      ["size", "Большой · 600 г", 230],
      ["addon", "Чашка шорпо", 90],
      ["addon", "Доп. мясо", 180],
    ],
  },
  {
    categoryId: "c1",
    name: "Плов",
    slug: "plov",
    description: "Рассыпчатый рис девзира с бараниной, морковью, нутом и чесноком, приготовленный в казане.",
    composition: "Рис, баранина, морковь, нут, лук, чеснок, зира",
    weight: "350 г",
    calories: 650,
    price: 380,
    tags: ["hit"],
    options: [
      ["size", "Стандарт · 350 г", 0],
      ["size", "Большой · 500 г", 150],
      ["addon", "Перепелиные яйца", 60],
      ["addon", "Ачичук", 90],
    ],
  },
  {
    categoryId: "c1",
    name: "Гуйру лагман",
    slug: "lagman",
    description: "Тянутая лапша с обжаренной говядиной, болгарским перцем и овощами в густом соусе.",
    composition: "Лапша, говядина, перец, помидоры, редька, чеснок, соус",
    weight: "380 г",
    calories: 610,
    price: 360,
    tags: ["spicy"],
    options: [
      ["addon", "Доп. лапша", 60],
      ["addon", "Острый соус", 30],
    ],
  },
  {
    categoryId: "c1",
    name: "Куурдак",
    slug: "kuurdak",
    description: "Жаркое из баранины с картофелем и луком, томлёное в казане до золотистой корочки.",
    composition: "Баранина, картофель, лук, специи",
    weight: "320 г",
    calories: 680,
    price: 450,
    tags: ["new"],
  },
  {
    categoryId: "c1",
    name: "Шашлык из баранины",
    slug: "shashlik",
    description: "Сочная маринованная баранина на углях. Цена за один шампур.",
    composition: "Баранина, лук, специи",
    weight: "180 г",
    calories: 420,
    price: 290,
    options: [
      ["addon", "Маринованный лук", 30],
      ["addon", "Лепёшка", 40],
    ],
  },
  {
    categoryId: "c2",
    name: "Шорпо",
    slug: "shorpo",
    description: "Прозрачный наваристый бульон из баранины с картофелем, морковью и зеленью.",
    composition: "Баранина, картофель, морковь, лук, зелень",
    weight: "400 мл",
    price: 320,
  },
  {
    categoryId: "c2",
    name: "Ашлям-фу",
    slug: "ashlyam-fu",
    description: "Холодный каракольский суп: лапша, крахмальное желе и омлет в остром уксусном бульоне.",
    composition: "Лапша, крахмальное желе, яйцо, бульон, уксус, перец",
    weight: "350 мл",
    price: 180,
    tags: ["spicy", "new"],
  },
  {
    categoryId: "c3",
    name: "Манты",
    slug: "manty",
    description: "Сочные манты на пару с рубленой говядиной и курдючным салом.",
    composition: "Тесто, говядина, лук, курдючное сало",
    weight: "5 шт",
    calories: 560,
    price: 350,
    tags: ["hit"],
    options: [
      ["size", "5 шт", 0],
      ["size", "10 шт", 320],
      ["addon", "Сметана", 40],
      ["addon", "Острый соус", 30],
    ],
  },
  {
    categoryId: "c3",
    name: "Самса с мясом",
    slug: "samsa",
    description: "Слоёная самса из тандыра с говядиной и луком.",
    composition: "Слоёное тесто, говядина, лук, кунжут",
    weight: "180 г",
    price: 120,
    tags: ["hit"],
  },
  {
    categoryId: "c3",
    name: "Чучвара",
    slug: "chuchvara",
    description: "Маленькие пельмени ручной лепки, подаются со сметаной.",
    composition: "Тесто, говядина, лук, сметана",
    weight: "300 г",
    price: 330,
    options: [["addon", "В бульоне", 50]],
  },
  {
    categoryId: "c3",
    name: "Боорсоки",
    slug: "boorsok",
    description: "Пышные жареные кусочки теста — к чаю и к супу.",
    composition: "Тесто, масло",
    weight: "200 г",
    price: 150,
    isAvailable: false,
  },
  {
    categoryId: "c4",
    name: "Ачичук",
    slug: "achichuk",
    description: "Лёгкий салат из помидоров и лука — классика к плову и шашлыку.",
    composition: "Помидоры, лук, зелень, перец",
    weight: "200 г",
    price: 160,
  },
  {
    categoryId: "c4",
    name: "Свежий салат",
    slug: "fresh-salad",
    description: "Огурцы, помидоры и зелень с маслом и солью.",
    composition: "Огурцы, помидоры, зелень, масло",
    weight: "220 г",
    price: 220,
  },
  {
    categoryId: "c5",
    name: "Чай чёрный",
    slug: "tea",
    description: "Свежезаваренный чёрный чай в чайнике.",
    composition: "Чёрный чай",
    weight: "0,5 л",
    price: 150,
    options: [
      ["size", "Чайник 0,5 л", 0],
      ["size", "Чайник 1 л", 80],
      ["addon", "Молоко", 20],
      ["addon", "Лимон", 30],
    ],
  },
  {
    categoryId: "c5",
    name: "Айран",
    slug: "ayran",
    description: "Освежающий кисломолочный напиток.",
    composition: "Кисломолочный продукт, вода, соль",
    weight: "0,5 л",
    price: 90,
    options: [
      ["size", "0,5 л", 0],
      ["size", "1 л", 70],
    ],
  },
  {
    categoryId: "c5",
    name: "Компот из сухофруктов",
    slug: "kompot",
    description: "Домашний компот из кураги, чернослива и изюма.",
    composition: "Курага, чернослив, изюм, вода, сахар",
    weight: "0,5 л",
    price: 120,
    options: [
      ["size", "0,5 л", 0],
      ["size", "1 л", 80],
    ],
  },
];

export const testDishes: Dish[] = seeds.map((seed, index) => {
  const id = `d${index + 1}`;
  return {
    id,
    categoryId: seed.categoryId,
    name: seed.name,
    slug: seed.slug,
    description: seed.description,
    composition: seed.composition,
    weight: seed.weight,
    calories: seed.calories ?? null,
    price: seed.price,
    imageUrl: `/images/dishes/${seed.slug}.jpg`,
    tags: seed.tags ?? [],
    isAvailable: seed.isAvailable ?? true,
    sortOrder: index + 1,
    options: (seed.options ?? []).map(([group, name, priceDelta], i) => ({
      id: `${id}-o${i + 1}`,
      dishId: id,
      group,
      name,
      priceDelta,
    })),
  };
});

export const testPromoCodes = [
  { code: "SALAM15", type: "percent", value: 15, validUntil: null, maxUses: null, usedCount: 0 },
  { code: "BOOZ100", type: "fixed", value: 100, validUntil: "2027-12-31T23:59:59+06:00", maxUses: 100, usedCount: 3 },
  { code: "OLD2025", type: "percent", value: 10, validUntil: "2025-12-31T23:59:59+06:00", maxUses: null, usedCount: 0 },
] as const;
