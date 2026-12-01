-- Booz Ui: схема базы (раздел 7 ТЗ).
-- Деньги — целые сомы (int). Время — timestamptz (UTC), отображение по Бишкеку.

-- ---------------------------------------------------------------------------
-- Вспомогательное
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Администратор: пользователь Supabase Auth с app_metadata.role = 'admin' (этап 5).
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

-- ---------------------------------------------------------------------------
-- Меню
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text not null default '',
  composition text not null default '',
  weight text not null default '',
  calories int check (calories >= 0),
  price int not null check (price >= 0),
  image_url text not null default '',
  tags text[] not null default '{}' check (tags <@ array['hit', 'spicy', 'new']),
  is_available boolean not null default true,
  -- «Скрыть блюдо» в админке: скрытое не видно на сайте.
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index dishes_category_idx on public.dishes (category_id, sort_order);
create trigger dishes_updated_at before update on public.dishes
  for each row execute function public.set_updated_at();

create table public.dish_options (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes (id) on delete cascade,
  -- В ТЗ поле называется group; group — зарезервированное слово SQL.
  option_group text not null check (option_group in ('size', 'addon')),
  name text not null check (char_length(name) between 1 and 60),
  price_delta int not null default 0,
  sort_order int not null default 0
);
create index dish_options_dish_idx on public.dish_options (dish_id, sort_order);

-- ---------------------------------------------------------------------------
-- Доставка, промокоды, настройки
-- ---------------------------------------------------------------------------

create table public.delivery_zones (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  fee int not null check (fee >= 0),
  min_order int not null default 0 check (min_order >= 0),
  free_from int check (free_from >= 0),
  polygon jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true
);

create table public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and char_length(code) between 2 and 32),
  type text not null check (type in ('fixed', 'percent')),
  value int not null check (value > 0),
  valid_until timestamptz,
  max_uses int check (max_uses > 0),
  used_count int not null default 0 check (used_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (type <> 'percent' or value <= 100)
);

-- Одна строка настроек (id = 1).
create table public.settings (
  id int primary key default 1 check (id = 1),
  open_time time not null default '10:00',
  close_time time not null default '23:00',
  phone text not null default '',
  address text not null default '',
  banner_badge text not null default '',
  banner_title text not null default '',
  banner_text text not null default '',
  min_order int not null default 0,
  free_from int,
  orders_paused boolean not null default false,
  telegram_chat_id text,
  updated_at timestamptz not null default now()
);
create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Заказы
-- ---------------------------------------------------------------------------

create type public.order_status as enum ('new', 'accepted', 'cooking', 'on_the_way', 'delivered', 'cancelled');

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number int not null unique default nextval('public.order_number_seq'),
  customer_name text not null,
  phone text not null check (phone ~ '^\+996\d{9}$'),
  address text,
  entrance text,
  floor text,
  apartment text,
  comment text,
  delivery_type text not null check (delivery_type in ('delivery', 'pickup')),
  zone_id text references public.delivery_zones (id),
  scheduled_at timestamptz,
  payment_method text not null check (payment_method in ('cash', 'card', 'qr')),
  payment_proof_url text,
  subtotal int not null check (subtotal >= 0),
  delivery_fee int not null check (delivery_fee >= 0),
  discount int not null default 0 check (discount >= 0),
  total int not null check (total >= 0),
  promo_code text,
  status public.order_status not null default 'new',
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter sequence public.order_number_seq owned by public.orders.number;
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_phone_idx on public.orders (phone, created_at desc);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- Название и цена — на момент заказа: изменения меню не ломают историю.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  dish_id uuid references public.dishes (id) on delete set null,
  dish_name text not null,
  options_json jsonb not null default '{}',
  qty int not null check (qty between 1 and 50),
  unit_price int not null check (unit_price >= 0)
);
create index order_items_order_idx on public.order_items (order_id);

-- Публичный «статус по ссылке»: только id и статус, без имени/телефона/адреса.
-- Клиент подписывается на эту таблицу через Realtime на странице /order/[id].
create table public.order_tracking (
  id uuid primary key references public.orders (id) on delete cascade,
  status public.order_status not null,
  cancel_reason text,
  updated_at timestamptz not null default now()
);

create or replace function public.sync_order_tracking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.order_tracking (id, status, cancel_reason, updated_at)
  values (new.id, new.status, new.cancel_reason, now())
  on conflict (id) do update
    set status = excluded.status, cancel_reason = excluded.cancel_reason, updated_at = now();
  return new;
end $$;

create trigger orders_sync_tracking
  after insert or update of status, cancel_reason on public.orders
  for each row execute function public.sync_order_tracking();

-- Создание заказа одной транзакцией: списание промокода + заказ + позиции.
-- Суммы уже посчитаны сервером приложения по ценам из базы.
create or replace function public.place_order(p_order jsonb, p_items jsonb)
returns table (id uuid, number int)
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_number int;
  v_promo text := nullif(p_order ->> 'promo_code', '');
begin
  if v_promo is not null then
    update public.promo_codes p
       set used_count = p.used_count + 1
     where p.code = v_promo
       and p.is_active
       and (p.valid_until is null or p.valid_until > now())
       and (p.max_uses is null or p.used_count < p.max_uses);
    if not found then
      raise exception 'promo_invalid' using errcode = 'P0001';
    end if;
  end if;

  insert into public.orders (
    customer_name, phone, address, entrance, floor, apartment, comment,
    delivery_type, zone_id, scheduled_at, payment_method,
    subtotal, delivery_fee, discount, total, promo_code
  ) values (
    p_order ->> 'customer_name', p_order ->> 'phone',
    nullif(p_order ->> 'address', ''), nullif(p_order ->> 'entrance', ''),
    nullif(p_order ->> 'floor', ''), nullif(p_order ->> 'apartment', ''),
    nullif(p_order ->> 'comment', ''),
    p_order ->> 'delivery_type', nullif(p_order ->> 'zone_id', ''),
    (p_order ->> 'scheduled_at')::timestamptz, p_order ->> 'payment_method',
    (p_order ->> 'subtotal')::int, (p_order ->> 'delivery_fee')::int,
    (p_order ->> 'discount')::int, (p_order ->> 'total')::int, v_promo
  )
  returning orders.id, orders.number into v_id, v_number;

  insert into public.order_items (order_id, dish_id, dish_name, options_json, qty, unit_price)
  select v_id, (i ->> 'dish_id')::uuid, i ->> 'dish_name', coalesce(i -> 'options_json', '{}'),
         (i ->> 'qty')::int, (i ->> 'unit_price')::int
    from jsonb_array_elements(p_items) as i;

  return query select v_id, v_number;
end $$;

revoke execute on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security: читать меню может любой, менять — только админ.
-- Заказы и промокоды клиенту недоступны напрямую (только через API сайта).
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_options enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.promo_codes enable row level security;
alter table public.settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_tracking enable row level security;

create policy "public read active categories" on public.categories
  for select using (is_active or public.is_admin());
create policy "public read visible dishes" on public.dishes
  for select using (is_visible or public.is_admin());
create policy "public read options of visible dishes" on public.dish_options
  for select using (
    public.is_admin()
    or exists (select 1 from public.dishes d where d.id = dish_id and d.is_visible)
  );
create policy "public read active zones" on public.delivery_zones
  for select using (is_active or public.is_admin());
create policy "public read settings" on public.settings
  for select using (true);
create policy "public read order status" on public.order_tracking
  for select using (true);

create policy "admin write categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write dishes" on public.dishes
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write dish options" on public.dish_options
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write zones" on public.delivery_zones
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write settings" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all promo codes" on public.promo_codes
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all order items" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

-- Чат Telegram не отдаём наружу: анонимам — только публичные колонки настроек.
revoke select on public.settings from anon;
grant select (id, open_time, close_time, phone, address, banner_badge, banner_title, banner_text,
              min_order, free_from, orders_paused, updated_at) on public.settings to anon;

-- ---------------------------------------------------------------------------
-- Realtime: живой статус для клиента и новые заказы для админки.
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.order_tracking, public.orders;

-- ---------------------------------------------------------------------------
-- Storage: фото блюд (публичные) и скриншоты оплаты (приватные).
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('dish-images', 'dish-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do nothing;

create policy "admin manage dish images" on storage.objects
  for all using (bucket_id = 'dish-images' and public.is_admin())
  with check (bucket_id = 'dish-images' and public.is_admin());
create policy "admin read payment proofs" on storage.objects
  for select using (bucket_id = 'payment-proofs' and public.is_admin());
