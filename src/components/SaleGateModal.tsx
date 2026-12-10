import React, { useState } from 'react';
import { SaleUser } from '../types';
import { ShieldCheck, UserCheck } from 'lucide-react';

interface SaleGateModalProps {
  initialUser: SaleUser | null;
  canClose?: boolean;
  onConfirm: (user: SaleUser, fillConsultant: boolean) => void;
  onClose?: () => void;
}

export const SaleGateModal: React.FC<SaleGateModalProps> = ({
  initialUser,
  canClose = false,
  onConfirm,
  onClose,
}) => {
  const [name, setName] = useState(initialUser?.name || '');
  const [phone, setPhone] = useState(initialUser?.phone || '');
  const [fillConsultant, setFillConsultant] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const digits = cleanPhone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setError('Vui lòng nhập đầy đủ họ tên nhân viên kinh doanh.');
      return;
    }
    if (digits.length < 9 || digits.length > 12) {
      setError('Vui lòng nhập số điện thoại hợp lệ (9–12 chữ số).');
      return;
    }
    setError('');
    onConfirm({ name: cleanName, phone: cleanPhone }, fillConsultant);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/75 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-stone-200"
      >
        <div className="bg-[#946B37] px-6 py-5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">
                Xác nhận thông tin Nhân viên Sale
              </h2>
              <p className="text-xs text-white/85">
                Bắt buộc trước khi xem giỏ hàng &amp; cập nhật trạng thái căn
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed">
            <span className="font-bold">Lưu ý:</span> Mọi thao tác cập nhật trạng thái căn (Giữ
            chỗ, Đã cọc, Đã ký HĐMB...) sẽ được ghi nhận theo <strong>Họ tên &amp; SĐT</strong>{' '}
            của bạn để đồng bộ chung cho cả team.
          </div>

          <label className="block text-xs">
            <span className="font-bold text-stone-700">Họ và tên Sale *</span>
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-medium focus:border-[#946B37] focus:outline-none"
            />
          </label>

          <label className="block text-xs">
            <span className="font-bold text-stone-700">Số điện thoại *</span>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="VD: 0909123456"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-medium focus:border-[#946B37] focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={fillConsultant}
              onChange={(e) => setFillConsultant(e.target.checked)}
              className="h-4 w-4 accent-[#946B37]"
            />
            Tự điền tên &amp; SĐT này vào mục Tư vấn viên trên phiếu tính giá
          </label>

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            {canClose && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-stone-300 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#946B37] py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95"
            >
              <ShieldCheck className="h-4 w-4" />
              Vào ứng dụng
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
