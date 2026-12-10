import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { ActivityLogEntry, ApartmentUnit, SaleUser, UnitStatus } from '../types';

export interface SupabaseSyncConfig {
  url: string;
  anonKey: string;
}

const SYNC_CFG_KEY = 'bds_supabase_cfg_v2';

// Anon public key dành cho trình duyệt client (bảo vệ bằng RLS trên Supabase)
const DEFAULT_SUPABASE_URL = 'https://hikbdtlketxkiziwivsy.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhpa2JkdGxrZXR4a2l6aXdpdnN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4ODAzNDgsImV4cCI6MjExMjQ1NjM0OH0.vJyQny9UdvLIjr4f6JqtIbRH-ZXdqmVW9P2Bty56R4Y';

export function getSupabaseConfig(): SupabaseSyncConfig {
  // 1. Ưu tiên biến môi trường build-time (GitHub Actions Secrets / .env)
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }
  // 2. Cấu hình lưu tay trên trình duyệt
  try {
    const raw = localStorage.getItem(SYNC_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseSyncConfig>;
      if (parsed.url?.trim() && parsed.anonKey?.trim()) {
        return {
          url: parsed.url.trim(),
          anonKey: parsed.anonKey.trim(),
        };
      }
    }
  } catch {
    // ignore
  }
  // 3. Mặc định của dự án
  return {
    url: DEFAULT_SUPABASE_URL,
    anonKey: DEFAULT_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function saveSupabaseConfig(cfg: SupabaseSyncConfig): void {
  localStorage.setItem(
    SYNC_CFG_KEY,
    JSON.stringify({ url: cfg.url.trim(), anonKey: cfg.anonKey.trim() })
  );
}

export function hasEnvSupabaseConfig(): boolean {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  return Boolean(envUrl && envKey);
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;
  const sig = `${cfg.url}|${cfg.anonKey}`;
  if (cachedClient && cachedKey === sig) return cachedClient;
  cachedClient = createClient(cfg.url, cfg.anonKey);
  cachedKey = sig;
  return cachedClient;
}

export interface RemoteUnitStateRow {
  unit_id: string;
  project_id: string;
  unit_code: string;
  status: UnitStatus;
  updated_by_name: string;
  updated_by_phone: string;
  updated_at: string;
  unit_payload: ApartmentUnit | null;
}

export interface RemoteActivityRow {
  id: string;
  project_id: string;
  unit_id: string;
  unit_code: string;
  action: string;
  from_status: UnitStatus | null;
  to_status: UnitStatus | null;
  sale_name: string;
  sale_phone: string;
  created_at: string;
}

export function mapRemoteLog(row: RemoteActivityRow): ActivityLogEntry {
  return {
    id: row.id,
    projectId: row.project_id,
    unitId: row.unit_id,
    unitCode: row.unit_code,
    action: row.action,
    fromStatus: row.from_status || undefined,
    toStatus: row.to_status || undefined,
    saleName: row.sale_name,
    salePhone: row.sale_phone,
    createdAt: row.created_at,
  };
}

export async function fetchAllRemoteUnitStates(): Promise<RemoteUnitStateRow[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('unit_states')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(2500);
  if (error) throw error;
  return (data || []) as RemoteUnitStateRow[];
}

export async function fetchRecentActivityLogs(limit = 100): Promise<ActivityLogEntry[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data || []) as RemoteActivityRow[]).map(mapRemoteLog);
}

export async function upsertRemoteUnitState(
  unit: ApartmentUnit,
  sale: SaleUser
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const now = unit.updatedAt || new Date().toISOString();
  const { error } = await client.from('unit_states').upsert(
    {
      unit_id: unit.id,
      project_id: unit.projectId,
      unit_code: unit.code,
      status: unit.status || 'available',
      updated_by_name: sale.name,
      updated_by_phone: sale.phone,
      updated_at: now,
      unit_payload: unit,
    },
    { onConflict: 'unit_id' }
  );
  if (error) throw error;
}

export async function pushBulkUnitsToRemote(
  units: ApartmentUnit[],
  sale: SaleUser
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || units.length === 0) return;
  const now = new Date().toISOString();
  const rows = units.map((u) => ({
    unit_id: u.id,
    project_id: u.projectId,
    unit_code: u.code,
    status: u.status || 'available',
    updated_by_name: u.updatedByName || sale.name,
    updated_by_phone: u.updatedByPhone || sale.phone,
    updated_at: u.updatedAt || now,
    unit_payload: u,
  }));
  const CHUNK_SIZE = 150;
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    const { error } = await client
      .from('unit_states')
      .upsert(chunk, { onConflict: 'unit_id' });
    if (error) throw error;
  }
}

export async function deleteRemoteUnitState(unitId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from('unit_states').delete().eq('unit_id', unitId);
  if (error) throw error;
}

export async function insertRemoteActivityLog(entry: ActivityLogEntry): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from('activity_logs').insert({
    id: entry.id,
    project_id: entry.projectId,
    unit_id: entry.unitId,
    unit_code: entry.unitCode,
    action: entry.action,
    from_status: entry.fromStatus || null,
    to_status: entry.toStatus || null,
    sale_name: entry.saleName,
    sale_phone: entry.salePhone,
    created_at: entry.createdAt,
  });
  if (error) throw error;
}

export function subscribeRealtimeSync(handlers: {
  onUnitStateUpsert: (row: RemoteUnitStateRow) => void;
  onUnitStateDelete: (unitId: string) => void;
  onActivityInsert: (entry: ActivityLogEntry) => void;
}): RealtimeChannel | null {
  const client = getSupabaseClient();
  if (!client) return null;

  const channel = client
    .channel('bds-realtime-sync')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'unit_states' },
      (payload) => handlers.onUnitStateUpsert(payload.new as RemoteUnitStateRow)
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'unit_states' },
      (payload) => handlers.onUnitStateUpsert(payload.new as RemoteUnitStateRow)
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'unit_states' },
      (payload) => {
        const oldRow = payload.old as { unit_id?: string };
        if (oldRow?.unit_id) handlers.onUnitStateDelete(oldRow.unit_id);
      }
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'activity_logs' },
      (payload) =>
        handlers.onActivityInsert(mapRemoteLog(payload.new as RemoteActivityRow))
    )
    .subscribe();

  return channel;
}
