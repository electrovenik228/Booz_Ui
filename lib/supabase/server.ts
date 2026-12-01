import "server-only";
import { createClient } from "@supabase/supabase-js";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Не задана переменная окружения ${name} (см. .env.example)`);
  return value;
}

const options = { auth: { persistSession: false, autoRefreshToken: false } } as const;

/** Анонимный клиент: читает только то, что разрешено RLS (меню, настройки). */
export function createPublicClient() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_ANON_KEY"), options);
}

/**
 * Сервисный клиент: обходит RLS. Только на сервере — создание заказов,
 * страница статуса, загрузка скриншотов оплаты. Ключ никогда не попадает в браузер.
 */
export function createServiceClient() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), options);
}
