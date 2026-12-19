-- Libère le stock réservé lors d'une annulation, d'une expiration ou d'un rollback partiel
create or replace function release_stock(p_variant uuid, p_qty int) returns boolean language plpgsql as $$
begin
  update product_variants
     set reserved = greatest(0, reserved - p_qty)
   where id = p_variant;
  return found;
end $$;
