import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { signInAdmin } from '../lib/adminAuth';

export const AdminLoginModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signInAdmin(email, password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không đăng nhập được.');
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 text-xs shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-stone-900">
            <Lock className="h-4 w-4" /> Đăng nhập Admin
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-stone-600">
          Bảng hàng, Quản lý Dự án và Cài đặt đồng bộ chỉ dành cho Admin.
        </p>
        <label className="block">
          <span className="font-semibold text-stone-700">Email</span>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        <label className="block">
          <span className="font-semibold text-stone-700">Mật khẩu</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        {error && <div className="font-semibold text-red-700">{error}</div>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-stone-900 py-2.5 font-bold text-white disabled:opacity-60"
        >
          {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  );
};
