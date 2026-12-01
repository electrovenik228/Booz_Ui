import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const priceFormatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

/** 1250 → «1 250 сом» (неразрывные пробелы, чтобы сумма не переносилась). */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(value).replace(/\s/g, " ")} сом`;
}

/** «+996 700 123 456» → «tel:+996700123456» */
export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
