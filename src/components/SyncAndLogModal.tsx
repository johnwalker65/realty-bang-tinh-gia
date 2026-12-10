import React, { useState } from 'react';
import { ActivityLogEntry, UNIT_STATUS_META } from '../types';
import {
  getSupabaseConfig,
  hasEnvSupabaseConfig,
  saveSupabaseConfig,
} from '../lib/supabaseSync';
import {
  ArrowRight,
  Cloud,
  CloudOff,
  History,
  RefreshCw,
  UploadCloud,
  X,
} from 'lucide-react';

interface SyncAndLogModalProps {
  isAdmin: boolean;
  logs: ActivityLogEntry[];
  syncStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  syncError: string | null;
  onReconnect: () => void;
  onPushAllToServer: () => Promise<void>;
  onClose: () => void;
}

export function formatTimeVN(iso: string): string {
  try {
    const d = new Date(iso);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    return `${hh}:${mm} · ${dd}/${mo}/${d.getFullYear()}`;
  } catch {
    return iso;
  }
}

export const SyncAndLogModal: React.FC<SyncAndLogModalProps> = ({
  isAdmin,
  logs,
  syncStatus,
  syncError,
  onReconnect,
  onPushAllToServer,
  onClose,
}) => {
  const initialCfg = getSupabaseConfig();
  const isEnvManaged = hasEnvSupabaseConfig();
  const [url, setUrl] = useState(initialCfg.url);
  const [anonKey, setAnonKey] = useState(initialCfg.anonKey);
  const [pushing, setPushing] = useState(false);
  const [tab, setTab] = useState<'logs' | 'sync'>('logs');

  const handleSaveCfg = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig({ url, anonKey });
    onReconnect();
  };

  const handlePush = async () => {
    setPushing(true);
    try {
      await onPushAllToServer();
    } finally {
      setPushing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('logs')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                tab === 'logs'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Nhật ký cập nhật ({logs.length})
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setTab('sync')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  tab === 'sync'
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {syncStatus === 'connected' ? (
                  <Cloud className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <CloudOff className="h-3.5 w-3.5 text-amber-500" />
                )}
                Cài đặt Đồng bộ Team
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'logs' && (
            <div className="space-y-2.5">
              {logs.length === 0 ? (
                <div className="py-12 text-center text-sm text-stone-500">
                  Chưa có lịch sử cập nhật trạng thái nào. Khi có Sale đổi trạng thái căn, lịch sử
                  sẽ hiện ngay tại đây.
                </div>
              ) : (
                logs.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold text-stone-900">{item.unitCode}</span>
                        {item.fromStatus && item.toStatus ? (
                          <span className="inline-flex items-center gap-1">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${UNIT_STATUS_META[item.fromStatus].badgeClass}`}
                            >
                              {UNIT_STATUS_META[item.fromStatus].label}
                            </span>
                            <ArrowRight className="h-3 w-3 text-stone-400" />
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${UNIT_STATUS_META[item.toStatus].badgeClass}`}
                            >
                              {UNIT_STATUS_META[item.toStatus].label}
                            </span>
                          </span>
                        ) : (
                          <span className="text-stone-700">{item.action}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-stone-500">
                        {formatTimeVN(item.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-stone-600">
                      Cập nhật bởi: <strong className="text-stone-900">{item.saleName}</strong> —{' '}
                      <span>{item.salePhone}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {isAdmin && tab === 'sync' && (
            <div className="space-y-4">
              {/* Status banner */}
              <div
                className={`flex items-center justify-between rounded-xl border p-3.5 text-xs ${
                  syncStatus === 'connected'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : syncStatus === 'error'
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <div>
                  <div className="font-bold">
                    {syncStatus === 'connected' && '✓ Đang kết nối đồng bộ Realtime (Supabase)'}
                    {syncStatus === 'connecting' && 'Đang kết nối tới máy chủ đồng bộ...'}
                    {syncStatus === 'disconnected' &&
                      'Chưa cấu hình máy chủ đồng bộ chung (đang lưu cục bộ trên máy)'}
                    {syncStatus === 'error' && 'Lỗi kết nối đồng bộ Supabase'}
                  </div>
                  {syncError && <div className="mt-1 text-[11px]">{syncError}</div>}
                </div>
                {syncStatus === 'connected' && (
                  <button
                    type="button"
                    onClick={onReconnect}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Làm mới
                  </button>
                )}
              </div>

              {isEnvManaged ? (
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-700">
                  Máy chủ đồng bộ đã được cấu hình sẵn trong bản deploy (GitHub Secrets), tất cả
                  thành viên mở link đều tự động đồng bộ realtime.
                </div>
              ) : (
                <form onSubmit={handleSaveCfg} className="space-y-3 text-xs">
                  <div className="font-bold text-stone-800">
                    Kết nối Supabase miễn phí (để đồng bộ Realtime giữa mọi điện thoại):
                  </div>
                  <label className="block">
                    <span className="font-semibold text-stone-700">Supabase Project URL</span>
                    <input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://xxxxxxxxxxxx.supabase.co"
                      className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-stone-700">Supabase Anon Public Key</span>
                    <input
                      value={anonKey}
                      onChange={(e) => setAnonKey(e.target.value)}
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    Lưu &amp; Kết nối đồng bộ
                  </button>
                </form>
              )}

              {syncStatus === 'connected' && (
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-2 text-xs">
                  <div className="font-bold text-stone-800">Khởi tạo dữ liệu chung lần đầu</div>
                  <p className="text-stone-600">
                    Nếu database trên Supabase mới tạo còn trống, bấm nút bên dưới 1 lần để đẩy
                    toàn bộ bảng hàng hiện tại lên server chung.
                  </p>
                  <button
                    type="button"
                    disabled={pushing}
                    onClick={handlePush}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#25704A] px-3.5 py-2 font-bold text-white hover:opacity-95 disabled:opacity-60"
                  >
                    <UploadCloud className="h-4 w-4" />
                    {pushing ? 'Đang đẩy dữ liệu...' : 'Đẩy toàn bộ bảng hàng lên Server chung'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
