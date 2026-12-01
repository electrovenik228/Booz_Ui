/** Телефоны Кыргызстана: +996 XXX XXX XXX. */

const PREFIX = "996";

/** Любой ввод → только цифры номера без кода страны (до 9 цифр). */
function localDigits(input: string): string {
  let digits = input.replace(/\D/g, "");
  // Пользователь стёр часть префикса («+99») — это не цифры номера.
  if (digits.length < PREFIX.length && PREFIX.startsWith(digits)) return "";
  if (digits.startsWith(PREFIX)) digits = digits.slice(PREFIX.length);
  // Местный формат «0700 123 456»: номера после +996 с нуля не начинаются.
  digits = digits.replace(/^0+/, "");
  return digits.slice(0, 9);
}

/** Маска для поля ввода: «+996 700 123 456». */
export function formatPhoneInput(input: string): string {
  const d = localDigits(input);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean);
  return ["+996", ...parts].join(" ");
}

/** Нормализованный вид для хранения: «+996700123456». */
export function normalizePhone(input: string): string {
  return `+${PREFIX}${localDigits(input)}`;
}

export const isValidPhone = (input: string): boolean => /^\+996\d{9}$/.test(normalizePhone(input));
