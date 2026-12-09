-- Koila Sekuwa Admin & CMS Schema for Supabase
-- Run this in Supabase SQL Editor if tables are not yet created.

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id text primary key,
  name text not null,
  image text default '',
  display_order integer default 0,
  is_visible boolean default true,
  created_at timestamptz default now()
);

-- 2. Menu Items
create table if not exists public.menu_items (
  id serial primary key,
  name text not null,
  category text references public.categories(id) on delete set null,
  price numeric not null default 0,
  discount_price numeric,
  image text default '',
  description text default '',
  veg boolean default false,
  spice_level integer default 1,
  bestseller boolean default false,
  is_popular boolean default false,
  popular_order integer default 0,
  popular_badge text default 'Popular',
  popular_rating numeric default 4.8,
  popular_reviews integer default 50,
  is_available boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- 3. Locations / Branches
create table if not exists public.locations (
  id text primary key,
  name text not null,
  area text default '',
  address text default '',
  description text default '',
  phone text default '',
  hours text default '',
  image text default '',
  additional_images text[] default '{}',
  map_link text default '',
  map_embed text default '',
  is_primary boolean default false,
  is_active boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- 4. Offers
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text default '',
  code text default '',
  tone text default 'red',
  discount_text text default '',
  banner_image text default '',
  start_date date,
  end_date date,
  is_active boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- 5. Customer Reviews / Testimonials
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  role text default '',
  photo text default '',
  rating integer default 5,
  review_text text not null,
  status text default 'approved', -- 'pending' | 'approved' | 'rejected'
  show_on_homepage boolean default true,
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- 6. Happy Members
create table if not exists public.happy_members (
  id uuid primary key default gen_random_uuid(),
  customer_name text default '',
  caption text default '',
  photo text not null,
  location_id text default '',
  has_permission boolean default true,
  is_featured boolean default false,
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- 7. Blog & Articles
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text default '',
  content text default '',
  cover_image text default '',
  author text default 'Koila Sekuwa Team',
  tag text default 'Behind the Grill',
  read_time text default '4 min read',
  published_at text default '',
  status text default 'published', -- 'draft' | 'published'
  is_featured boolean default false,
  seo_title text default '',
  seo_description text default '',
  created_at timestamptz default now()
);

-- 8. Gallery
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text default '',
  category text default 'Food',
  image text not null,
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- 9. Contact Messages, Reservations & Newsletter
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  type text default 'contact', -- 'contact' | 'reservation' | 'newsletter' | 'enquiry'
  name text default '',
  email text default '',
  phone text default '',
  message text default '',
  meta jsonb default '{}'::jsonb,
  status text default 'unread', -- 'unread' | 'read' | 'resolved'
  created_at timestamptz default now()
);

-- 10. Site & Homepage Settings (key-value JSONB store)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- 11. Activity Log
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  module text not null,
  details text default '',
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.locations enable row level security;
alter table public.offers enable row level security;
alter table public.reviews enable row level security;
alter table public.happy_members enable row level security;
alter table public.articles enable row level security;
alter table public.gallery_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

-- Public read policies for published content
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read menu_items" on public.menu_items for select using (true);
create policy "Public read locations" on public.locations for select using (true);
create policy "Public read offers" on public.offers for select using (true);
create policy "Public read reviews" on public.reviews for select using (true);
create policy "Public read happy_members" on public.happy_members for select using (true);
create policy "Public read articles" on public.articles for select using (true);
create policy "Public read gallery_items" on public.gallery_items for select using (true);
create policy "Public read site_settings" on public.site_settings for select using (true);

-- Public insert for contact messages / reservations / newsletter / reviews
create policy "Public insert contact_messages" on public.contact_messages for insert with check (true);
create policy "Public insert reviews" on public.reviews for insert with check (true);

-- Authenticated admin full access policies
create policy "Admin all categories" on public.categories for all to authenticated using (true) with check (true);
create policy "Admin all menu_items" on public.menu_items for all to authenticated using (true) with check (true);
create policy "Admin all locations" on public.locations for all to authenticated using (true) with check (true);
create policy "Admin all offers" on public.offers for all to authenticated using (true) with check (true);
create policy "Admin all reviews" on public.reviews for all to authenticated using (true) with check (true);
create policy "Admin all happy_members" on public.happy_members for all to authenticated using (true) with check (true);
create policy "Admin all articles" on public.articles for all to authenticated using (true) with check (true);
create policy "Admin all gallery_items" on public.gallery_items for all to authenticated using (true) with check (true);
create policy "Admin all contact_messages" on public.contact_messages for all to authenticated using (true) with check (true);
create policy "Admin all site_settings" on public.site_settings for all to authenticated using (true) with check (true);
create policy "Admin all activity_logs" on public.activity_logs for all to authenticated using (true) with check (true);

-- Grant schema, table, and sequence privileges for PostgREST roles
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
