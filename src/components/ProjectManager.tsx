import React from 'react';
import {
  DiscountItem,
  GiftItem,
  InstallmentKind,
  PaymentInstallmentTemplate,
  PaymentMethod,
  ProjectConfig,
} from '../types';
import { Building2, ImagePlus, Plus, Trash2 } from 'lucide-react';

interface ProjectManagerProps {
  projects: ProjectConfig[];
  selectedProject: ProjectConfig;
  onSelectProject: (projectId: string) => void;
  onUpdateProject: (updated: ProjectConfig) => void;
  onAddProject: () => void;
  onDeleteProject: (projectId: string) => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({
  projects,
  selectedProject,
  onSelectProject,
  onUpdateProject,
  onAddProject,
  onDeleteProject,
}) => {
  const p = selectedProject;

  const updateField = <K extends keyof ProjectConfig>(key: K, value: ProjectConfig[K]) => {
    onUpdateProject({ ...p, [key]: value });
  };

  // Discounts
  const addDiscount = () => {
    const next: DiscountItem = {
      id: `disc-${Date.now()}`,
      name: 'Ưu đãi mới',
      type: 'fixed',
      value: 10_000_000,
      enabled: true,
    };
    updateField('discounts', [...p.discounts, next]);
  };

  const updateDiscount = (id: string, patch: Partial<DiscountItem>) => {
    updateField(
      'discounts',
      p.discounts.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  };

  const removeDiscount = (id: string) => {
    updateField(
      'discounts',
      p.discounts.filter((d) => d.id !== id)
    );
  };

  // Gifts
  const addGift = () => {
    const next: GiftItem = {
      id: `gift-${Date.now()}`,
      icon: '🎁',
      text: 'Quà tặng / lưu ý mới',
      enabled: true,
    };
    updateField('gifts', [...p.gifts, next]);
  };

  const updateGift = (id: string, patch: Partial<GiftItem>) => {
    updateField(
      'gifts',
      p.gifts.map((g) => (g.id === id ? { ...g, ...patch } : g))
    );
  };

  const removeGift = (id: string) => {
    updateField(
      'gifts',
      p.gifts.filter((g) => g.id !== id)
    );
  };

  // Payment Methods
  const addPaymentMethod = () => {
    const next: PaymentMethod = {
      id: `pm-${Date.now()}`,
      name: 'Phương thức thanh toán mới',
      shortTitle: 'PHƯƠNG THỨC THANH TOÁN MỚI',
      collectCertificateVatAtHandover: true,
      deductDepositFromFirstStandard: true,
      installments: [
        {
          id: `ins-${Date.now()}-dep`,
          label: '',
          description: 'Đặt cọc – ký TTĐC',
          percent: 0,
          kind: 'deposit',
          fixedAmount: 50_000_000,
        },
        {
          id: `ins-${Date.now()}-1`,
          label: '1',
          description: 'Ký HĐMB (gồm tiền cọc)',
          percent: 20,
          kind: 'standard',
        },
        {
          id: `ins-${Date.now()}-2`,
          label: '2',
          description: 'Thông báo bàn giao căn hộ',
          percent: 75,
          kind: 'handover',
        },
        {
          id: `ins-${Date.now()}-kpbt`,
          label: '',
          description: 'Kinh phí bảo trì (thu khi bàn giao)',
          percent: 2,
          kind: 'maintenance',
        },
        {
          id: `ins-${Date.now()}-3`,
          label: '3',
          description: 'Thông báo bàn giao GCN QSHCH (không gồm VAT)',
          percent: 5,
          kind: 'certificate',
        },
      ],
    };
    updateField('paymentMethods', [...p.paymentMethods, next]);
  };

  const updatePaymentMethod = (pmId: string, patch: Partial<PaymentMethod>) => {
    updateField(
      'paymentMethods',
      p.paymentMethods.map((pm) => (pm.id === pmId ? { ...pm, ...patch } : pm))
    );
  };

  const removePaymentMethod = (pmId: string) => {
    if (p.paymentMethods.length <= 1) return;
    updateField(
      'paymentMethods',
      p.paymentMethods.filter((pm) => pm.id !== pmId)
    );
  };

  const updateInstallment = (
    pmId: string,
    insId: string,
    patch: Partial<PaymentInstallmentTemplate>
  ) => {
    updateField(
      'paymentMethods',
      p.paymentMethods.map((pm) =>
        pm.id === pmId
          ? {
              ...pm,
              installments: pm.installments.map((ins) =>
                ins.id === insId ? { ...ins, ...patch } : ins
              ),
            }
          : pm
      )
    );
  };

  const addInstallment = (pmId: string) => {
    const next: PaymentInstallmentTemplate = {
      id: `ins-${Date.now()}`,
      label: '',
      description: 'Đợt thanh toán mới',
      percent: 10,
      kind: 'standard',
    };
    updateField(
      'paymentMethods',
      p.paymentMethods.map((pm) =>
        pm.id === pmId ? { ...pm, installments: [...pm.installments, next] } : pm
      )
    );
  };

  const removeInstallment = (pmId: string, insId: string) => {
    updateField(
      'paymentMethods',
      p.paymentMethods.map((pm) =>
        pm.id === pmId
          ? { ...pm, installments: pm.installments.filter((ins) => ins.id !== insId) }
          : pm
      )
    );
  };

  // Upload Layout / FloorPlan
  const handleUploadLayout = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const baseName = file.name.replace(/\.[^.]+$/, '');
    updateField('layouts', [
      ...p.layouts,
      {
        id: `layout-${Date.now()}`,
        code: baseName.toUpperCase().slice(0, 12),
        name: `LAYOUT ${baseName.toUpperCase()}`,
        imageDataUrl: dataUrl,
      },
    ]);
    e.target.value = '';
  };

  const handleUploadFloorPlan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const baseName = file.name.replace(/\.[^.]+$/, '');
    updateField('floorPlans', [
      ...p.floorPlans,
      {
        id: `fp-${Date.now()}`,
        name: `MẶT BẰNG ${baseName.toUpperCase()}`,
        building: baseName.toUpperCase().slice(0, 12),
        imageDataUrl: dataUrl,
      },
    ]);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Project switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Building2 className="h-5 w-5 text-stone-500" />
          <span className="text-sm font-bold text-stone-800">Dự án đang cấu hình:</span>
          {projects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => onSelectProject(proj.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                proj.id === p.id
                  ? 'text-white shadow-sm'
                  : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
              }`}
              style={proj.id === p.id ? { backgroundColor: proj.themePrimary } : undefined}
            >
              {proj.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddProject}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            <Plus className="h-3.5 w-3.5" /> Tạo dự án mới
          </button>
          {projects.length > 1 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Xóa dự án "${p.name}" và toàn bộ căn hộ của dự án này?`)) {
                  onDeleteProject(p.id);
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" /> Xóa dự án
            </button>
          )}
        </div>
      </div>

      {/* Section 1: General Info & Tax Formula */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-stone-900">1. Thông tin &amp; Màu thương hiệu</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="block">
              <span className="font-semibold text-stone-700">Tên dự án</span>
              <input
                value={p.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-bold"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-stone-700">Phân khu / Tòa</span>
              <input
                value={p.subdivision}
                onChange={(e) => updateField('subdivision', e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
              />
            </label>
            <label className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
              <span className="font-semibold text-stone-700">Màu chính (Banner/Tiêu đề)</span>
              <input
                type="color"
                value={p.themePrimary}
                onChange={(e) => updateField('themePrimary', e.target.value)}
                className="h-7 w-12 cursor-pointer rounded border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
              <span className="font-semibold text-stone-700">Màu nhấn (Ưu đãi/Quà tặng)</span>
              <input
                type="color"
                value={p.themeAccent}
                onChange={(e) => updateField('themeAccent', e.target.value)}
                className="h-7 w-12 cursor-pointer rounded border-0 bg-transparent"
              />
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-stone-900">2. Công thức VAT &amp; Kinh phí bảo trì</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="block">
              <span className="font-semibold text-stone-700">Thuế VAT (%)</span>
              <input
                type="number"
                step="0.1"
                value={p.vatRate}
                onChange={(e) => updateField('vatRate', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-stone-700">Giá đất trừ (đ/m² tim tường)</span>
              <input
                type="number"
                step="1000"
                value={p.landDeductionPerSqm}
                onChange={(e) => updateField('landDeductionPerSqm', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-stone-700">Kinh phí bảo trì (%)</span>
              <input
                type="number"
                step="0.1"
                value={p.maintenanceFeeRate}
                onChange={(e) => updateField('maintenanceFeeRate', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
              />
            </label>
          </div>
          <p className="text-[11px] text-stone-500">
            Công thức: VAT = (Giá HĐMB trước VAT − Giá đất được trừ × DT tim tường) × VAT%. Nếu dự
            án không trừ giá đất, để Giá đất trừ = 0.
          </p>
        </div>
      </div>

      {/* Section 3: Layouts & Floor Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900">
              3. Thư viện ảnh Layout 3D ({p.layouts.length})
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800">
              <ImagePlus className="h-3.5 w-3.5" />
              Upload ảnh Layout
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadLayout}
                className="hidden"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {p.layouts.map((l) => (
              <div key={l.id} className="rounded-lg border border-stone-200 p-2 space-y-1.5">
                <img
                  src={l.imageDataUrl}
                  alt={l.name}
                  className="h-28 w-full rounded bg-stone-50 object-contain"
                />
                <div className="flex items-center gap-1">
                  <input
                    value={l.name}
                    onChange={(e) =>
                      updateField(
                        'layouts',
                        p.layouts.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x))
                      )
                    }
                    className="w-full rounded border border-stone-200 px-2 py-1 text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'layouts',
                        p.layouts.filter((x) => x.id !== l.id)
                      )
                    }
                    className="rounded p-1 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900">
              4. Thư viện Mặt bằng tầng ({p.floorPlans.length})
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800">
              <ImagePlus className="h-3.5 w-3.5" />
              Upload Mặt bằng
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadFloorPlan}
                className="hidden"
              />
            </label>
          </div>
          <div className="space-y-2.5">
            {p.floorPlans.map((fp) => (
              <div key={fp.id} className="rounded-lg border border-stone-200 p-2 space-y-1.5">
                <img
                  src={fp.imageDataUrl}
                  alt={fp.name}
                  className="h-24 w-full rounded bg-stone-50 object-contain"
                />
                <div className="flex items-center gap-1.5">
                  <input
                    value={fp.name}
                    onChange={(e) =>
                      updateField(
                        'floorPlans',
                        p.floorPlans.map((x) =>
                          x.id === fp.id ? { ...x, name: e.target.value } : x
                        )
                      )
                    }
                    className="w-full rounded border border-stone-200 px-2 py-1 text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'floorPlans',
                        p.floorPlans.filter((x) => x.id !== fp.id)
                      )
                    }
                    className="rounded p-1 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 5: Discounts & Gifts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900">5. Danh sách Ưu đãi mặc định</h3>
            <button
              type="button"
              onClick={addDiscount}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold hover:bg-stone-50"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm ưu đãi
            </button>
          </div>
          <div className="space-y-2">
            {p.discounts.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-stone-50 p-2">
                <input
                  type="checkbox"
                  checked={d.enabled}
                  onChange={(e) => updateDiscount(d.id, { enabled: e.target.checked })}
                  className="h-4 w-4 accent-emerald-700"
                />
                <input
                  value={d.name}
                  onChange={(e) => updateDiscount(d.id, { name: e.target.value })}
                  className="min-w-[140px] flex-1 rounded border border-stone-300 bg-white px-2 py-1 text-xs"
                />
                <select
                  value={d.type}
                  onChange={(e) =>
                    updateDiscount(d.id, { type: e.target.value as 'fixed' | 'percent' })
                  }
                  className="rounded border border-stone-300 bg-white px-2 py-1 text-xs"
                >
                  <option value="fixed">VNĐ</option>
                  <option value="percent">%</option>
                </select>
                <input
                  type="number"
                  step={d.type === 'percent' ? '0.1' : '1000000'}
                  value={d.value}
                  onChange={(e) => updateDiscount(d.id, { value: Number(e.target.value) })}
                  className="w-28 rounded border border-stone-300 bg-white px-2 py-1 text-right text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() => removeDiscount(d.id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900">6. Quà tặng &amp; Lưu ý nổi bật</h3>
            <button
              type="button"
              onClick={addGift}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold hover:bg-stone-50"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm dòng
            </button>
          </div>
          <div className="space-y-2">
            {p.gifts.map((g) => (
              <div key={g.id} className="flex items-center gap-2 rounded-lg bg-stone-50 p-2">
                <input
                  type="checkbox"
                  checked={g.enabled}
                  onChange={(e) => updateGift(g.id, { enabled: e.target.checked })}
                  className="h-4 w-4 accent-emerald-700"
                />
                <input
                  value={g.icon}
                  onChange={(e) => updateGift(g.id, { icon: e.target.value })}
                  className="w-10 rounded border border-stone-300 bg-white px-1.5 py-1 text-center text-xs"
                />
                <input
                  value={g.text}
                  onChange={(e) => updateGift(g.id, { text: e.target.value })}
                  className="flex-1 rounded border border-stone-300 bg-white px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeGift(g.id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 7: Payment Methods */}
      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-stone-900">
            7. Các phương thức thanh toán ({p.paymentMethods.length})
          </h3>
          <button
            type="button"
            onClick={addPaymentMethod}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            <Plus className="h-3.5 w-3.5" /> Thêm phương thức
          </button>
        </div>

        <div className="space-y-4">
          {p.paymentMethods.map((pm) => (
            <div key={pm.id} className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    value={pm.name}
                    onChange={(e) => updatePaymentMethod(pm.id, { name: e.target.value })}
                    placeholder="Tên hiển thị"
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                  />
                  <input
                    value={pm.shortTitle}
                    onChange={(e) => updatePaymentMethod(pm.id, { shortTitle: e.target.value })}
                    placeholder="Tiêu đề bảng tiến độ (IN HOA)"
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs uppercase"
                  />
                </div>
                {p.paymentMethods.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePaymentMethod(pm.id)}
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    Xóa PTTT
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-stone-700">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={pm.deductDepositFromFirstStandard}
                    onChange={(e) =>
                      updatePaymentMethod(pm.id, {
                        deductDepositFromFirstStandard: e.target.checked,
                      })
                    }
                    className="accent-amber-700"
                  />
                  Tiền đặt cọc trừ vào đợt 1
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={pm.collectCertificateVatAtHandover}
                    onChange={(e) =>
                      updatePaymentMethod(pm.id, {
                        collectCertificateVatAtHandover: e.target.checked,
                      })
                    }
                    className="accent-amber-700"
                  />
                  Đợt bàn giao gom VAT của đợt GCN (5% GCN không gồm VAT)
                </label>
              </div>

              <div className="space-y-1.5">
                {pm.installments.map((ins) => (
                  <div
                    key={ins.id}
                    className="grid grid-cols-12 items-center gap-1.5 rounded bg-white p-1.5 border border-stone-200 text-xs"
                  >
                    <input
                      value={ins.label}
                      onChange={(e) =>
                        updateInstallment(pm.id, ins.id, { label: e.target.value })
                      }
                      placeholder="Đợt"
                      className="col-span-1 rounded border border-stone-200 px-1.5 py-1 text-center"
                    />
                    <input
                      value={ins.description}
                      onChange={(e) =>
                        updateInstallment(pm.id, ins.id, { description: e.target.value })
                      }
                      className="col-span-5 rounded border border-stone-200 px-2 py-1"
                    />
                    <select
                      value={ins.kind}
                      onChange={(e) =>
                        updateInstallment(pm.id, ins.id, {
                          kind: e.target.value as InstallmentKind,
                        })
                      }
                      className="col-span-3 rounded border border-stone-200 px-1.5 py-1"
                    >
                      <option value="deposit">Đặt cọc (VNĐ)</option>
                      <option value="standard">Đợt thường (%)</option>
                      <option value="handover">Đợt bàn giao (%)</option>
                      <option value="maintenance">KPBT (%)</option>
                      <option value="certificate">Đợt GCN/Sổ hồng (%)</option>
                    </select>
                    {ins.kind === 'deposit' || ins.fixedAmount !== undefined ? (
                      <input
                        type="number"
                        step="1000000"
                        value={ins.fixedAmount || 0}
                        onChange={(e) =>
                          updateInstallment(pm.id, ins.id, {
                            fixedAmount: Number(e.target.value),
                          })
                        }
                        className="col-span-2 rounded border border-stone-200 px-1.5 py-1 text-right font-semibold"
                      />
                    ) : (
                      <input
                        type="number"
                        step="0.5"
                        value={ins.percent}
                        onChange={(e) =>
                          updateInstallment(pm.id, ins.id, { percent: Number(e.target.value) })
                        }
                        className="col-span-2 rounded border border-stone-200 px-1.5 py-1 text-right font-semibold"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeInstallment(pm.id, ins.id)}
                      className="col-span-1 flex justify-center text-red-600 hover:bg-red-50 py-1 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addInstallment(pm.id)}
                  className="inline-flex items-center gap-1 rounded border border-dashed border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm đợt thanh toán
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 8: Legal Note */}
      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-2">
        <h3 className="text-sm font-bold text-stone-900">8. Ghi chú pháp lý cuối phiếu</h3>
        <textarea
          rows={4}
          value={p.legalNote}
          onChange={(e) => updateField('legalNote', e.target.value)}
          className="w-full rounded-lg border border-stone-300 p-2.5 text-xs leading-relaxed"
        />
      </div>
    </div>
  );
};
