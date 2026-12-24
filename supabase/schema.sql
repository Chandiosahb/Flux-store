-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Electronics','Fashion','Home & Living','Beauty','Sports','Accessories')),
  description text,
  price integer not null check (price > 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  open_parcel_requested boolean not null default false,
  subtotal integer not null,
  delivery_fee integer not null,
  total integer not null,
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;
-- All data access is through Vercel server functions using the service-role key.
-- Do not create public INSERT/UPDATE policies for orders or products.
-- The service-role key must never be placed in VITE_ variables or frontend code.

insert into public.products (name,category,description,price,stock,image_url) values
('Wireless Earbuds','Electronics','Everyday wireless audio.',2499,20,null),
('Minimal Wrist Watch','Accessories','Clean everyday timepiece.',3299,12,null),
('Classic Everyday Backpack','Fashion','A practical carry-all for daily use.',2799,15,null),
('Desk Organizer Set','Home & Living','Keep your workspace in order.',1499,18,null),
('Sports Water Bottle','Sports','Reusable bottle for everyday activity.',999,25,null),
('Everyday Care Kit','Beauty','A simple personal-care essentials set.',1899,10,null)
on conflict do nothing;
