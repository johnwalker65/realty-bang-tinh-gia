-- =====================================================================
-- SQL khởi tạo Database đồng bộ Realtime (an toàn chạy lại nhiều lần)
-- Copy toàn bộ -> dán vào Supabase SQL Editor -> bấm Run
-- =====================================================================

create table if not exists public.unit_states (
  unit_id text primary key,
  project_id text not null,
  unit_code text not null,
  status text not null default 'available',
  updated_by_name text not null default '',
  updated_by_phone text not null default '',
  updated_at timestamptz not null default now(),
  unit_payload jsonb
);

create table if not exists public.activity_logs (
  id text primary key,
  project_id text not null,
  unit_id text not null,
  unit_code text not null,
  action text not null,
  from_status text,
  to_status text,
  sale_name text not null,
  sale_phone text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created_at
  on public.activity_logs (created_at desc);

-- Cấp quyền đọc/ghi cho client public (anon & authenticated)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.unit_states to anon, authenticated;
grant select, insert on public.activity_logs to anon, authenticated;

-- Bật Row Level Security & chính sách cho team sale
alter table public.unit_states enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "Allow team read unit_states" on public.unit_states;
create policy "Allow team read unit_states"
  on public.unit_states for select to anon, authenticated using (true);

drop policy if exists "Allow team write unit_states" on public.unit_states;
create policy "Allow team write unit_states"
  on public.unit_states for insert to anon, authenticated with check (true);

drop policy if exists "Allow team update unit_states" on public.unit_states;
create policy "Allow team update unit_states"
  on public.unit_states for update to anon, authenticated using (true) with check (true);

drop policy if exists "Allow team delete unit_states" on public.unit_states;
create policy "Allow team delete unit_states"
  on public.unit_states for delete to anon, authenticated using (true);

drop policy if exists "Allow team read activity_logs" on public.activity_logs;
create policy "Allow team read activity_logs"
  on public.activity_logs for select to anon, authenticated using (true);

drop policy if exists "Allow team insert activity_logs" on public.activity_logs;
create policy "Allow team insert activity_logs"
  on public.activity_logs for insert to anon, authenticated with check (true);

-- Bật Realtime an toàn (không lỗi nếu bảng đã được thêm từ trước)
do $$
begin
  alter publication supabase_realtime add table public.unit_states;
exception when duplicate_object then
  null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.activity_logs;
exception when duplicate_object then
  null;
end $$;
