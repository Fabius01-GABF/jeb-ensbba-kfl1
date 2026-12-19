-- JEB 2027 — schéma Supabase/Postgres
create extension if not exists "pgcrypto";

-- ===== Contenu =====
create table settings (key text primary key, value jsonb not null, updated_at timestamptz default now());
create table event_days (id serial primary key, slug text unique not null, label text not null, date date, kind text check (kind in ('pre','science','cohesion')) not null, sort int default 0);
create table program_items (
  id uuid primary key default gen_random_uuid(),
  day_id int references event_days(id) on delete cascade,
  title text not null, description text, type text check (type in ('conference','presentation','concours','distinction','repas','jeux','culture','sport','autre')) default 'autre',
  start_time time, end_time time, location text, is_time_confirmed boolean default false,
  published boolean default true, sort int default 0
);
create table filieres (code text primary key, name text not null, short_desc text, accent text, sort int default 0);
create table faq_items (id serial primary key, question text not null, answer text not null, category text, sort int default 0, published boolean default true);
create table team_members (id uuid primary key default gen_random_uuid(), full_name text not null, role text, commission text, photo_url text, consent boolean default false, sort int default 0);
create table partners (id uuid primary key default gen_random_uuid(), name text not null, tier text check (tier in ('principal','or','argent','media','technique','institutionnel')), logo_url text, website text, published boolean default false, sort int default 0);
create table gallery_items (id uuid primary key default gen_random_uuid(), day_id int references event_days(id), url text not null, caption text, kind text default 'photo', published boolean default false, sort int default 0);

-- ===== Billetterie =====
create table products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null, kind text check (kind in ('pass','tshirt','pack')) not null,
  name text not null, description text, price_fcfa int not null check (price_fcfa >= 0),
  days_mask int default 3, -- bit1 = vendredi, bit2 = samedi
  max_per_order int default 10, active boolean default true, sale_ends_at timestamptz, sort int default 0
);
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  label text not null, -- ex. 'M'
  stock int, -- null = illimité
  reserved int default 0 check (reserved >= 0),
  constraint stock_ok check (stock is null or reserved <= stock)
);
create type order_status as enum ('pending','paid','cancelled','expired','refunded');
create table orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  idempotency_key text unique,
  buyer_name text not null, buyer_phone text not null, buyer_filiere text, buyer_status text,
  total_fcfa int not null, status order_status default 'pending',
  payment_method text, expires_at timestamptz, paid_at timestamptz,
  created_at timestamptz default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id), variant_id uuid references product_variants(id),
  qty int not null check (qty > 0), unit_price_fcfa int not null, holder_name text
);
create table payments (
  id uuid primary key default gen_random_uuid(), order_id uuid references orders(id),
  provider text, provider_tx_id text unique, amount_fcfa int, status text, raw jsonb, created_at timestamptz default now()
);
create table tickets (
  id uuid primary key default gen_random_uuid(), order_id uuid references orders(id) on delete cascade,
  order_item_id uuid references order_items(id), code text unique not null, sig text not null,
  holder_name text, days_mask int default 3, tshirt_collected boolean default false, created_at timestamptz default now()
);
create table scan_logs (
  id uuid primary key default gen_random_uuid(), ticket_id uuid references tickets(id),
  day int check (day in (1,2)), result text, scanned_by uuid, scanned_at timestamptz default now(),
  unique (ticket_id, day) deferrable initially immediate -- 1 entrée valide / jour (insérer seulement result='valid')
);

-- ===== Formulaires & stats =====
create table contact_messages (id uuid primary key default gen_random_uuid(), name text, contact text, subject text, message text, created_at timestamptz default now(), handled boolean default false);
create table partner_leads (id uuid primary key default gen_random_uuid(), org text, person text, phone text, email text, support_type text, message text, created_at timestamptz default now(), handled boolean default false);
create table jys_events (id bigserial primary key, template text, format text, created_at timestamptz default now()); -- aucune donnée perso
create table admin_profiles (user_id uuid primary key references auth.users(id), role text check (role in ('owner','staff','scanner')) not null);
create table audit_log (id bigserial primary key, actor uuid, action text, entity text, entity_id text, meta jsonb, at timestamptz default now());

-- ===== Fonctions =====
create or replace function reserve_stock(p_variant uuid, p_qty int) returns boolean language plpgsql as $$
begin
  update product_variants set reserved = reserved + p_qty
   where id = p_variant and (stock is null or reserved + p_qty <= stock);
  return found;
end $$;

-- ===== RLS =====
alter table settings enable row level security; alter table event_days enable row level security;
alter table program_items enable row level security; alter table filieres enable row level security;
alter table faq_items enable row level security; alter table partners enable row level security;
alter table products enable row level security; alter table product_variants enable row level security;
alter table gallery_items enable row level security; alter table team_members enable row level security;
alter table orders enable row level security; alter table order_items enable row level security;
alter table payments enable row level security; alter table tickets enable row level security;
alter table scan_logs enable row level security; alter table contact_messages enable row level security;
alter table partner_leads enable row level security; alter table jys_events enable row level security;
alter table admin_profiles enable row level security; alter table audit_log enable row level security;

create policy "public read" on settings for select using (true);
create policy "public read" on event_days for select using (true);
create policy "public read" on program_items for select using (published);
create policy "public read" on filieres for select using (true);
create policy "public read" on faq_items for select using (published);
create policy "public read" on partners for select using (published);
create policy "public read" on products for select using (active);
create policy "public read" on product_variants for select using (true);
create policy "public read" on gallery_items for select using (published);
create policy "public read" on team_members for select using (consent);
-- orders, tickets, payments, scan_logs, messages, leads, jys_events, admin_*, audit_log : aucune policy anon
-- => accès uniquement via service_role (Route Handlers) ; l'admin lit via policies "staff" à ajouter selon admin_profiles.
