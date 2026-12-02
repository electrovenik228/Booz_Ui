-- Явные права для Data API.
-- В новых проектах Supabase Cloud таблицы не открываются ролям API автоматически
-- (локальный стек открывает), поэтому выдаём права явно. Что именно видно —
-- по-прежнему решает Row Level Security из первой миграции.

grant usage on schema public to anon, authenticated, service_role;

-- Посетители: только чтение меню, зон, публичных настроек и статуса заказа по id.
grant select on public.categories, public.dishes, public.dish_options,
  public.delivery_zones, public.order_tracking to anon, authenticated;
-- settings — только публичные колонки (без telegram_chat_id).
grant select (id, open_time, close_time, phone, address, banner_badge, banner_title, banner_text,
              min_order, free_from, orders_paused, updated_at) on public.settings to anon;

-- Администратор (authenticated + app_metadata.role = 'admin'): запись ограничена политиками RLS.
grant select, insert, update, delete on public.categories, public.dishes, public.dish_options,
  public.delivery_zones, public.promo_codes, public.settings, public.orders, public.order_items
  to authenticated;

-- Сервер сайта (service_role, обходит RLS): заказы, промокоды, скриншоты.
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Функции, которые вызываются внутри политик RLS.
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Будущие таблицы (этап 5 и дальше) сразу доступны серверу сайта.
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
