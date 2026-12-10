-- =====================================================================
-- KHÓA QUYỀN ADMIN (chạy sau supabase_schema.sql; chạy lại nhiều lần được)
-- Supabase > SQL Editor > dán toàn bộ > Run
--
-- Sau khi chạy:
--   * Chỉ Admin xóa được căn trên server.
--   * Sale chỉ đổi được trạng thái căn; giá và thông số của căn đã có
--     trên server được giữ nguyên.
-- Nếu chạy lại supabase_schema.sql thì phải chạy lại file này.
-- =====================================================================

create or replace function public.is_admin()
returns boolean language sql stable as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
$$;

drop policy if exists "Allow team delete unit_states" on public.unit_states;
drop policy if exists "Admin delete unit_states" on public.unit_states;
create policy "Admin delete unit_states"
  on public.unit_states for delete to authenticated using (public.is_admin());

create or replace function public.protect_unit_data()
returns trigger language plpgsql as $$
begin
  -- Chỉ lọc yêu cầu từ app; Admin và SQL Editor được sửa mọi thứ
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') or public.is_admin() then
    return new;
  end if;

  new.unit_id := old.unit_id;
  new.project_id := old.project_id;
  new.unit_code := old.unit_code;
  new.unit_payload := old.unit_payload || jsonb_strip_nulls(jsonb_build_object(
    'status', new.status,
    'updatedByName', new.updated_by_name,
    'updatedByPhone', new.updated_by_phone,
    'updatedAt', new.unit_payload ->> 'updatedAt'
  ));
  return new;
end $$;

drop trigger if exists protect_unit_data on public.unit_states;
create trigger protect_unit_data
  before update on public.unit_states
  for each row execute function public.protect_unit_data();

-- ---------------------------------------------------------------------
-- CẤP QUYỀN ADMIN: tạo tài khoản trước ở Authentication > Users > Add user
-- (chọn Auto Confirm User), rồi chạy riêng lệnh dưới với email của tài khoản đó.
-- Sửa email ngay trong SQL Editor, KHÔNG lưu email vào file này (repo công khai).
--
-- update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where email = 'EMAIL_ADMIN';
-- ---------------------------------------------------------------------
