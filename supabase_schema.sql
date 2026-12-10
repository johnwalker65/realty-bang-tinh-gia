-- =====================================================================
-- SQL khởi tạo Database đồng bộ Realtime cho App Bảng Tính Giá BĐS
-- Hướng dẫn: Dán toàn bộ nội dung này vào Supabase -> SQL Editor -> Run
-- =====================================================================

-- 1. Bảng lưu trạng thái & dữ liệu chung của từng căn hộ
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

-- 2. Bảng Nhật ký cập nhật (biết rõ Sale nào vừa đổi trạng thái căn nào, lúc mấy giờ)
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

-- 3. Bật Row Level Security & cho phép team sale truy cập qua anon key
alter table public.unit_states enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "Allow team read unit_states" on public.unit_states;
create policy "Allow team read unit_states"
  on public.unit_states for select using (true);

drop policy if exists "Allow team write unit_states" on public.unit_states;
create policy "Allow team write unit_states"
  on public.unit_states for insert with check (true);

drop policy if exists "Allow team update unit_states" on public.unit_states;
create policy "Allow team update unit_states"
  on public.unit_states for update using (true);

drop policy if exists "Allow team delete unit_states" on public.unit_states;
create policy "Allow team delete unit_states"
  on public.unit_states for delete using (true);

drop policy if exists "Allow team read activity_logs" on public.activity_logs;
create policy "Allow team read activity_logs"
  on public.activity_logs for select using (true);

drop policy if exists "Allow team insert activity_logs" on public.activity_logs;
create policy "Allow team insert activity_logs"
  on public.activity_logs for insert with check (true);

-- 4. Bật Supabase Realtime cho cả 2 bảng
alter publication supabase_realtime add table public.unit_states;
alter publication supabase_realtime add table public.activity_logs;
