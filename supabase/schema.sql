-- LULU TREATS schema
-- Run this in the Supabase SQL editor, then add the project URL and
-- service role key to .env.local. The service role key stays on the server.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  price integer not null check (price > 0),
  compare_at_price integer,
  category text not null check (category in ('cakes', 'cupcakes', 'cookies', 'other')),
  image text not null,
  available boolean not null default true,
  featured boolean not null default false,
  best_seller boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.app_users (
  id uuid primary key,
  email text unique not null,
  name text not null,
  phone text not null default '',
  password_hash text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key,
  order_number text unique not null,
  user_id uuid references public.app_users (id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  address text not null default '',
  notes text not null default '',
  fulfillment text not null check (fulfillment in ('delivery', 'collection')),
  payment_method text not null check (payment_method in ('cod', 'collection', 'mobile_money')),
  items jsonb not null,
  subtotal integer not null,
  delivery_fee integer not null,
  discount integer not null default 0,
  coupon_code text,
  total integer not null,
  status text not null check (status in ('received', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key,
  name text not null,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key,
  code text unique not null,
  type text not null check (type in ('percent', 'fixed')),
  value integer not null check (value > 0),
  min_order integer not null default 0,
  active boolean not null default true,
  expires_at timestamptz
);

create table if not exists public.settings (
  id text primary key,
  phone text not null,
  whatsapp text not null,
  email text not null,
  instagram text not null default '',
  facebook text not null default '',
  address text not null,
  hours text not null,
  about text not null,
  delivery_fee integer not null default 0,
  free_delivery_threshold integer not null default 0,
  mobile_money_enabled boolean not null default false,
  mobile_money_provider text not null default '',
  mobile_money_number text not null default '',
  announcement text not null default '',
  owner_password_is_default boolean not null default true
);

create table if not exists public.messages (
  id uuid primary key,
  name text not null,
  phone text not null,
  email text not null default '',
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists products_category_idx on public.products (category);

alter table public.products enable row level security;
alter table public.app_users enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.settings enable row level security;
alter table public.messages enable row level security;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
on storage.objects for select
to public
using (bucket_id = 'product-images');
