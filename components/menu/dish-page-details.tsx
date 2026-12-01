"use client";

import { useRouter } from "next/navigation";
import type { Dish } from "@/lib/menu/types";
import { DishDetails } from "./dish-details";

/** Полная страница блюда: после добавления возвращаемся в меню. */
export function DishPageDetails({ dish }: { dish: Dish }) {
  const router = useRouter();
  return <DishDetails dish={dish} onAdded={() => router.push("/")} />;
}
