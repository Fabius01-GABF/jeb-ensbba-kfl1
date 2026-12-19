-- Policies RLS pour les rôles admin (owner, staff, scanner)
-- Aucune policy anon sur orders, order_items, payments, tickets, scan_logs, contact_messages, partner_leads, jys_events, admin_profiles, audit_log

create or replace function is_admin_role(allowed_roles text[])
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
      from admin_profiles
     where user_id = auth.uid()
       and role = any(allowed_roles)
  );
$$;

-- Lecture propre profil
drop policy if exists "admin read own profile" on admin_profiles;
create policy "admin read own profile" on admin_profiles
  for select using (auth.uid() = user_id or is_admin_role(array['owner']));

-- Contenus & réglages : gestion par owner & staff
drop policy if exists "admin manage settings" on settings;
create policy "admin manage settings" on settings
  for all using (is_admin_role(array['owner'])) with check (is_admin_role(array['owner']));

drop policy if exists "admin manage program" on program_items;
create policy "admin manage program" on program_items
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "admin manage faq" on faq_items;
create policy "admin manage faq" on faq_items
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "admin manage partners" on partners;
create policy "admin manage partners" on partners
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "admin manage products" on products;
create policy "admin manage products" on products
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "admin manage variants" on product_variants;
create policy "admin manage variants" on product_variants
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

-- Commandes, paiements, billets : owner & staff uniquement (scanner n'y a pas accès)
drop policy if exists "staff manage orders" on orders;
create policy "staff manage orders" on orders
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "staff read order_items" on order_items;
create policy "staff read order_items" on order_items
  for select using (is_admin_role(array['owner','staff']));

drop policy if exists "staff read payments" on payments;
create policy "staff read payments" on payments
  for select using (is_admin_role(array['owner','staff']));

drop policy if exists "staff read tickets" on tickets;
create policy "staff read tickets" on tickets
  for select using (is_admin_role(array['owner','staff','scanner']));

drop policy if exists "scanner manage scan_logs" on scan_logs;
create policy "scanner manage scan_logs" on scan_logs
  for all using (is_admin_role(array['owner','staff','scanner'])) with check (is_admin_role(array['owner','staff','scanner']));

-- Messages, leads, stats & audit
drop policy if exists "staff manage messages" on contact_messages;
create policy "staff manage messages" on contact_messages
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "staff manage partner_leads" on partner_leads;
create policy "staff manage partner_leads" on partner_leads
  for all using (is_admin_role(array['owner','staff'])) with check (is_admin_role(array['owner','staff']));

drop policy if exists "staff read jys_events" on jys_events;
create policy "staff read jys_events" on jys_events
  for select using (is_admin_role(array['owner','staff']));

drop policy if exists "staff read audit_log" on audit_log;
create policy "staff read audit_log" on audit_log
  for select using (is_admin_role(array['owner','staff']));
