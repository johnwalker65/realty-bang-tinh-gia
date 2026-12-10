import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  ApartmentUnit,
  ConsultantProfile,
  DiscountItem,
  GiftItem,
  ProjectConfig,
} from './types';
import {
  DEFAULT_CONSULTANT,
  INITIAL_PROJECTS,
  INITIAL_UNITS,
} from './data/sampleData';
import {
  calculatePricing,
  formatVND,
  resolveDiscountDisplayName,
  resolveDiscountValue,
} from './utils/calculator';
import { PricingSheet } from './components/PricingSheet';
import { InventoryManager } from './components/InventoryManager';
import { ProjectManager } from './components/ProjectManager';
import { FloorPlanPinEditor } from './components/FloorPlanPinEditor';
import {
  Building2,
  Crosshair,
  Download,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Printer,
  RotateCcw,
  Save,
  Settings,
  Upload,
  User,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const STORAGE_KEY = 'bds_bang_tinh_gia_v6';

type ActiveTab = 'quote' | 'inventory' | 'projects';
type CustomerType = 'vn' | 'foreign';

interface SavedState {
  projects: ProjectConfig[];
  units: ApartmentUnit[];
  consultant: ConsultantProfile;
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        projects: INITIAL_PROJECTS,
        units: INITIAL_UNITS,
        consultant: DEFAULT_CONSULTANT,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      projects:
        Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? parsed.projects
          : INITIAL_PROJECTS,
      units: Array.isArray(parsed.units) ? parsed.units : INITIAL_UNITS,
      consultant: parsed.consultant || DEFAULT_CONSULTANT,
    };
  } catch {
    return {
      projects: INITIAL_PROJECTS,
      units: INITIAL_UNITS,
      consultant: DEFAULT_CONSULTANT,
    };
  }
}

function formatTodayVN(): string {
  const now = new Date();
  return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
}

export function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [projects, setProjects] = useState<ProjectConfig[]>(initial.projects);
  const [units, setUnits] = useState<ApartmentUnit[]>(initial.units);
  const [consultant, setConsultant] = useState<ConsultantProfile>(initial.consultant);

  const [activeTab, setActiveTab] = useState<ActiveTab>('quote');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initial.projects[0]?.id || ''
  );

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || projects[0],
    [projects, selectedProjectId]
  );

  const projectUnits = useMemo(
    () => units.filter((u) => u.projectId === selectedProject.id),
    [units, selectedProject.id]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initial.units.find((u) => u.code === 'C1.3-06-12')?.id ||
      initial.units.find((u) => u.projectId === initial.projects[0]?.id)?.id ||
      ''
  );
  const [customerType, setCustomerType] = useState<CustomerType>('vn');

  const [quoteDate, setQuoteDate] = useState<string>('9/12/2026');
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>(
    selectedProject.paymentMethods[0]?.id || ''
  );

  // Override discounts & gifts per quote (defaults synced when switching project)
  const [quoteDiscounts, setQuoteDiscounts] = useState<DiscountItem[]>(
    selectedProject.discounts
  );
  const [quoteGifts, setQuoteGifts] = useState<GiftItem[]>(selectedProject.gifts);

  const [showPinEditorInline, setShowPinEditorInline] = useState(false);
  const [previewScale, setPreviewScale] = useState(() => {
    if (typeof window === 'undefined') return 0.85;
    if (window.innerWidth < 860) {
      return Number(Math.max(0.42, Math.min(0.85, (window.innerWidth - 48) / 780)).toFixed(2));
    }
    return 0.85;
  });
  const [isExporting, setIsExporting] = useState(false);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: SavedState = { projects, units, consultant };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota exceeded
    }
  }, [projects, units, consultant]);

  // Keep selected unit / payment method / discounts synced when switching project
  useEffect(() => {
    const validUnit = projectUnits.find((u) => u.id === selectedUnitId);
    if (!validUnit) {
      setSelectedUnitId(projectUnits[0]?.id || '');
    }
    const validPm = selectedProject.paymentMethods.find(
      (pm) => pm.id === selectedPaymentMethodId
    );
    if (!validPm) {
      setSelectedPaymentMethodId(selectedProject.paymentMethods[0]?.id || '');
    }
    setQuoteDiscounts(selectedProject.discounts);
    setQuoteGifts(selectedProject.gifts);
  }, [selectedProject.id]);

  // Keep discounts & gifts updated if user edits them in ProjectManager
  useEffect(() => {
    setQuoteDiscounts(selectedProject.discounts);
    setQuoteGifts(selectedProject.gifts);
  }, [selectedProject.discounts, selectedProject.gifts]);

  const currentUnit: ApartmentUnit = useMemo(() => {
    const found = projectUnits.find((u) => u.id === selectedUnitId) || projectUnits[0];
    if (found) return found;
    return {
      id: 'temp-unit',
      projectId: selectedProject.id,
      code: 'A1-01-01',
      building: 'TOWER 1',
      block: 'Block A',
      floor: 'Tầng 01',
      unitNumber: 'Căn 01',
      unitType: '2PN – 2WC',
      direction: 'ĐÔNG NAM',
      view: 'Nội khu',
      builtArea: 70,
      usableArea: 64,
      listPriceBeforeVat: 2_500_000_000,
      layoutId: selectedProject.layouts[0]?.id,
      floorPlanId: selectedProject.floorPlans[0]?.id,
    };
  }, [projectUnits, selectedUnitId, selectedProject]);

  const currentPaymentMethod = useMemo(
    () =>
      selectedProject.paymentMethods.find((pm) => pm.id === selectedPaymentMethodId) ||
      selectedProject.paymentMethods[0],
    [selectedProject, selectedPaymentMethodId]
  );

  const currentLayout = useMemo(
    () => selectedProject.layouts.find((l) => l.id === currentUnit.layoutId),
    [selectedProject.layouts, currentUnit.layoutId]
  );

  const currentFloorPlan = useMemo(
    () => selectedProject.floorPlans.find((fp) => fp.id === currentUnit.floorPlanId),
    [selectedProject.floorPlans, currentUnit.floorPlanId]
  );

  const effectiveUnit: ApartmentUnit = useMemo(() => {
    if (customerType === 'foreign') {
      return {
        ...currentUnit,
        listPriceBeforeVat:
          currentUnit.foreignPriceBeforeVat ||
          Math.round(currentUnit.listPriceBeforeVat * 1.05),
      };
    }
    return currentUnit;
  }, [currentUnit, customerType]);

  const effectiveGifts = useMemo(() => {
    if (!currentPaymentMethod.excludesFurnitureGift) return quoteGifts;
    return quoteGifts.map((g) =>
      /nội thất|an cường/i.test(g.text) ? { ...g, enabled: false } : g
    );
  }, [quoteGifts, currentPaymentMethod.excludesFurnitureGift]);

  const pricing = useMemo(
    () =>
      calculatePricing(
        selectedProject,
        effectiveUnit,
        currentPaymentMethod,
        quoteDiscounts
      ),
    [selectedProject, effectiveUnit, currentPaymentMethod, quoteDiscounts]
  );

  const handleCustomerTypeChange = (nextType: CustomerType) => {
    setCustomerType(nextType);
    // Tự động chuyển sang PTTT 30% nếu chọn Người Nước Ngoài (hoặc về 20% cho Người VN)
    if (nextType === 'foreign') {
      const foreignPm = selectedProject.paymentMethods.find((pm) =>
        /30%|nước ngoài/i.test(pm.name)
      );
      if (foreignPm) setSelectedPaymentMethodId(foreignPm.id);
    } else {
      const vnPm = selectedProject.paymentMethods.find((pm) => /20%/i.test(pm.name));
      if (vnPm) setSelectedPaymentMethodId(vnPm.id);
    }
  };

  const updateCurrentUnit = (patch: Partial<ApartmentUnit>) => {
    setUnits((prev) => {
      const exists = prev.some((u) => u.id === currentUnit.id);
      if (exists) {
        return prev.map((u) => (u.id === currentUnit.id ? { ...u, ...patch } : u));
      }
      return [...prev, { ...currentUnit, ...patch }];
    });
  };

  // Export PNG HD
  const handleExportPng = async () => {
    if (!sheetRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(sheetRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        backgroundColor: '#F5EFE4',
      });
      const link = document.createElement('a');
      const safeCode = (currentUnit.code || 'phieu').replace(/[^a-zA-Z0-9._-]+/g, '_');
      link.download = `BangTinhGia_${safeCode}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export PNG failed:', err);
      alert('Không thể xuất ảnh PNG. Vui lòng thử lại hoặc dùng nút In / Lưu PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  // Export JSON backup
  const handleBackupJson = () => {
    const data = JSON.stringify({ projects, units, consultant }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BDS_SaoLuu_${formatTodayVN().replace(/\//g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SavedState;
      if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        setProjects(parsed.projects);
        setUnits(Array.isArray(parsed.units) ? parsed.units : []);
        if (parsed.consultant) setConsultant(parsed.consultant);
        setSelectedProjectId(parsed.projects[0].id);
        alert('Khôi phục dữ liệu thành công!');
      }
    } catch {
      alert('File sao lưu không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDemo = () => {
    if (
      window.confirm(
        'Khôi phục lại toàn bộ dữ liệu mẫu ban đầu (The Win City & The Emerald Sky)?'
      )
    ) {
      setProjects(INITIAL_PROJECTS);
      setUnits(INITIAL_UNITS);
      setConsultant(DEFAULT_CONSULTANT);
      setSelectedProjectId(INITIAL_PROJECTS[0].id);
      setSelectedUnitId(INITIAL_UNITS[0].id);
      setQuoteDate('9/12/2026');
    }
  };

  const handleAddProject = () => {
    const newId = `proj-${Date.now()}`;
    const template = INITIAL_PROJECTS[0];
    const newProj: ProjectConfig = {
      ...template,
      id: newId,
      name: 'DỰ ÁN MỚI',
      subdivision: 'PHÂN KHU MỚI',
      discounts: template.discounts.map((d, i) => ({ ...d, id: `${newId}-d-${i}` })),
      gifts: template.gifts.map((g, i) => ({ ...g, id: `${newId}-g-${i}` })),
      paymentMethods: template.paymentMethods.map((pm, i) => ({
        ...pm,
        id: `${newId}-pm-${i}`,
        installments: pm.installments.map((ins, j) => ({
          ...ins,
          id: `${newId}-ins-${i}-${j}`,
        })),
      })),
    };
    setProjects((prev) => [...prev, newProj]);
    setSelectedProjectId(newId);
  };

  const handleDeleteProject = (projId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projId);
      if (selectedProjectId === projId && next[0]) {
        setSelectedProjectId(next[0].id);
      }
      return next;
    });
    setUnits((prev) => prev.filter((u) => u.projectId !== projId));
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      {/* TOP NAVIGATION */}
      <header className="no-print sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-extrabold shadow-sm"
              style={{ backgroundColor: selectedProject.themePrimary }}
            >
              BĐS
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-stone-900">
                Bảng Tính Giá &amp; Tiến Độ Thanh Toán
              </div>
              <div className="text-[11px] text-stone-500">
                Đa dự án · Import Excel · Ghim mặt bằng · Xuất PNG/PDF gửi Zalo
              </div>
            </div>
          </div>

          {/* Tabs */}
          <nav className="flex items-center gap-1 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('quote')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'quote'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Tạo phiếu &amp; Xuất ảnh
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'inventory'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Bảng hàng &amp; Excel ({projectUnits.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'projects'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Quản lý Dự án ({projects.length})
            </button>
          </nav>

          {/* Backup / Reset */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleBackupJson}
              title="Sao lưu toàn bộ dữ liệu ra file JSON"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <Save className="h-3.5 w-3.5" /> Sao lưu
            </button>
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              title="Khôi phục dữ liệu từ file JSON"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <Upload className="h-3.5 w-3.5" /> Nạp JSON
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json"
              onChange={handleRestoreJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleResetDemo}
              title="Khôi phục dữ liệu mẫu"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Mẫu
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1440px] p-4">
        {activeTab === 'quote' && (
          <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] gap-5 items-start">
            {/* LEFT CONTROL PANEL */}
            <aside className="no-print space-y-4">
              {/* 1. Chọn dự án & căn */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                    <Building2 className="h-4 w-4 text-amber-700" />
                    Chọn Dự án &amp; Căn hộ
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuoteDate(formatTodayVN())}
                    className="text-[11px] font-semibold text-amber-700 hover:underline"
                  >
                    Ngày hôm nay
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label className="block col-span-2">
                    <span className="font-semibold text-stone-700">Dự án</span>
                    <select
                      value={selectedProject.id}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm font-bold"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.subdivision}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block col-span-2">
                    <span className="font-semibold text-stone-700">
                      Chọn căn từ bảng hàng ({projectUnits.length} căn)
                    </span>
                    <select
                      value={currentUnit.id}
                      onChange={(e) => setSelectedUnitId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm font-semibold"
                    >
                      {projectUnits.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.status === 'deposited' ? '[ĐÃ CỌC] ' : ''}
                          {u.code} ({u.building} · {u.unitType} ·{' '}
                          {formatVND(
                            customerType === 'foreign'
                              ? u.foreignPriceBeforeVat || Math.round(u.listPriceBeforeVat * 1.05)
                              : u.listPriceBeforeVat
                          )}{' '}
                          đ)
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Customer Type Switcher */}
                  <div className="col-span-2">
                    <span className="font-semibold text-stone-700">Đối tượng khách hàng</span>
                    <div className="mt-1 grid grid-cols-2 gap-1.5 rounded-lg bg-stone-100 p-1">
                      <button
                        type="button"
                        onClick={() => handleCustomerTypeChange('vn')}
                        className={`rounded-md py-1.5 text-xs font-bold transition ${
                          customerType === 'vn'
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Người Việt Nam
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCustomerTypeChange('foreign')}
                        className={`rounded-md py-1.5 text-xs font-bold transition ${
                          customerType === 'foreign'
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Người Nước Ngoài (+5%)
                      </button>
                    </div>
                  </div>

                  <label className="block">
                    <span className="font-semibold text-stone-700">Ngày báo giá</span>
                    <input
                      value={quoteDate}
                      onChange={(e) => setQuoteDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-stone-700">
                      Giá CĐT {customerType === 'foreign' ? '(NN)' : '(VN)'}
                    </span>
                    <input
                      type="number"
                      step="1000000"
                      value={effectiveUnit.listPriceBeforeVat}
                      onChange={(e) =>
                        updateCurrentUnit(
                          customerType === 'foreign'
                            ? { foreignPriceBeforeVat: Number(e.target.value) }
                            : { listPriceBeforeVat: Number(e.target.value) }
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-bold"
                    />
                  </label>
                </div>

                {/* Quick Edit Details */}
                <details className="rounded-lg border border-stone-200 bg-stone-50/70 p-2.5 text-xs">
                  <summary className="cursor-pointer font-semibold text-stone-700">
                    Chỉnh nhanh thông số căn &amp; vị trí mặt bằng
                  </summary>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <label>
                      <span className="text-stone-600">Mã căn</span>
                      <input
                        value={currentUnit.code}
                        onChange={(e) => updateCurrentUnit({ code: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Tòa</span>
                      <input
                        value={currentUnit.building}
                        onChange={(e) => updateCurrentUnit({ building: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Block</span>
                      <input
                        value={currentUnit.block}
                        onChange={(e) => updateCurrentUnit({ block: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Tầng</span>
                      <input
                        value={currentUnit.floor}
                        onChange={(e) => updateCurrentUnit({ floor: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Số căn</span>
                      <input
                        value={currentUnit.unitNumber}
                        onChange={(e) => updateCurrentUnit({ unitNumber: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Loại căn</span>
                      <input
                        value={currentUnit.unitType}
                        onChange={(e) => updateCurrentUnit({ unitType: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Hướng</span>
                      <input
                        value={currentUnit.direction}
                        onChange={(e) => updateCurrentUnit({ direction: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">View</span>
                      <input
                        value={currentUnit.view}
                        onChange={(e) => updateCurrentUnit({ view: e.target.value })}
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">DT tim tường (m²)</span>
                      <input
                        type="number"
                        step="0.1"
                        value={currentUnit.builtArea}
                        onChange={(e) =>
                          updateCurrentUnit({ builtArea: Number(e.target.value) })
                        }
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">DT thông thủy (m²)</span>
                      <input
                        type="number"
                        step="0.1"
                        value={currentUnit.usableArea}
                        onChange={(e) =>
                          updateCurrentUnit({ usableArea: Number(e.target.value) })
                        }
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label>
                      <span className="text-stone-600">Layout 3D</span>
                      <select
                        value={currentUnit.layoutId || ''}
                        onChange={(e) =>
                          updateCurrentUnit({ layoutId: e.target.value || undefined })
                        }
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      >
                        <option value="">-- Không --</option>
                        {selectedProject.layouts.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span className="text-stone-600">Mặt bằng tầng</span>
                      <select
                        value={currentUnit.floorPlanId || ''}
                        onChange={(e) =>
                          updateCurrentUnit({ floorPlanId: e.target.value || undefined })
                        }
                        className="mt-0.5 w-full rounded border border-stone-300 bg-white px-2 py-1"
                      >
                        <option value="">-- Không --</option>
                        {selectedProject.floorPlans.map((fp) => (
                          <option key={fp.id} value={fp.id}>
                            {fp.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {currentFloorPlan && (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() => setShowPinEditorInline((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Crosshair className="h-3.5 w-3.5" />
                        {showPinEditorInline
                          ? 'Ẩn khung chấm vị trí mặt bằng'
                          : 'Chấm / chỉnh vị trí căn trên mặt bằng'}
                      </button>
                      {showPinEditorInline && (
                        <div className="mt-2">
                          <FloorPlanPinEditor
                            imageDataUrl={currentFloorPlan.imageDataUrl}
                            unitCode={currentUnit.code}
                            pin={currentUnit.pin}
                            onChange={(pin) => updateCurrentUnit({ pin })}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </details>
              </div>

              {/* 2. Phương thức thanh toán & Ưu đãi */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-stone-900">
                  Phương thức thanh toán &amp; Ưu đãi
                </h2>

                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Chọn tiến độ thanh toán</span>
                  <select
                    value={currentPaymentMethod.id}
                    onChange={(e) => setSelectedPaymentMethodId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm font-semibold"
                  >
                    {selectedProject.paymentMethods.map((pm) => (
                      <option key={pm.id} value={pm.id}>
                        {pm.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-stone-700">
                    Bật / tắt ưu đãi áp dụng:
                  </div>
                  {quoteDiscounts.map((d) => {
                    const effName = resolveDiscountDisplayName(d, effectiveUnit.unitType);
                    const effVal = resolveDiscountValue(d, effectiveUnit.unitType);
                    return (
                    <label
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-emerald-50/50"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={d.enabled}
                          onChange={(e) =>
                            setQuoteDiscounts((prev) =>
                              prev.map((item) =>
                                item.id === d.id
                                  ? { ...item, enabled: e.target.checked }
                                  : item
                              )
                            )
                          }
                          className="h-4 w-4 accent-emerald-700"
                        />
                        <span className="font-medium text-stone-800">{effName}</span>
                      </span>
                      <span className="font-bold text-emerald-700 whitespace-nowrap">
                        {d.type === 'percent' ? `-${effVal}%` : `-${formatVND(effVal)} đ`}
                      </span>
                    </label>
                  );
                  })}
                  {currentPaymentMethod.discountPercent &&
                    currentPaymentMethod.discountPercent > 0 && (
                      <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs">
                        <span className="font-semibold text-emerald-900">
                          ✓{' '}
                          {currentPaymentMethod.discountLabel ||
                            `Chiết khấu PTTT ${currentPaymentMethod.discountPercent}%`}
                        </span>
                        <span className="font-bold text-emerald-800">
                          -{currentPaymentMethod.discountPercent}%
                        </span>
                      </div>
                    )}
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-stone-700">Quà tặng &amp; Lưu ý:</div>
                  {quoteGifts.map((g) => (
                    <label
                      key={g.id}
                      className="flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={g.enabled}
                        onChange={(e) =>
                          setQuoteGifts((prev) =>
                            prev.map((item) =>
                              item.id === g.id ? { ...item, enabled: e.target.checked } : item
                            )
                          )
                        }
                        className="mt-0.5 h-4 w-4 accent-emerald-700"
                      />
                      <span className="text-stone-700">
                        {g.icon} {g.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 3. Thông tin tư vấn viên */}
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                  <User className="h-4 w-4 text-amber-700" />
                  Thông tin Tư vấn viên &amp; Watermark
                </h2>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label className="block">
                    <span className="font-semibold text-stone-700">Họ tên tư vấn viên</span>
                    <input
                      value={consultant.name}
                      onChange={(e) =>
                        setConsultant({ ...consultant, name: e.target.value })
                      }
                      placeholder="Để trống nếu không hiển thị"
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-stone-700">Số điện thoại</span>
                    <input
                      value={consultant.phone}
                      onChange={(e) =>
                        setConsultant({ ...consultant, phone: e.target.value })
                      }
                      placeholder="VD: 0909xxxxxx"
                      className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consultant.showWatermark}
                    onChange={(e) =>
                      setConsultant({ ...consultant, showWatermark: e.target.checked })
                    }
                    className="h-4 w-4 accent-amber-700"
                  />
                  Hiển thị Watermark chéo mờ tên &amp; SĐT trên phiếu (chống sao chép)
                </label>
              </div>
            </aside>

            {/* RIGHT LIVE SHEET PREVIEW */}
            <section className="space-y-3">
              {/* Export Action Bar */}
              <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-600">Thu phóng:</span>
                  <button
                    type="button"
                    onClick={() => setPreviewScale((s) => Math.max(0.5, Number((s - 0.1).toFixed(2))))}
                    className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-100"
                    title="Thu nhỏ"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center text-xs font-bold tabular-nums">
                    {Math.round(previewScale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewScale((s) => Math.min(1.2, Number((s + 0.1).toFixed(2))))}
                    className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-100"
                    title="Phóng to"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportPng}
                    disabled={isExporting}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    style={{ backgroundColor: selectedProject.themeAccent }}
                  >
                    {isExporting ? (
                      <Download className="h-4 w-4 animate-bounce" />
                    ) : (
                      <ImageIcon className="h-4 w-4" />
                    )}
                    {isExporting ? 'Đang xuất ảnh...' : 'Xuất ảnh PNG (HD gửi Zalo)'}
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                    style={{ backgroundColor: selectedProject.themePrimary }}
                  >
                    <Printer className="h-4 w-4" />
                    In / Lưu PDF
                  </button>
                </div>
              </div>

              {/* Sheet Container */}
              <div className="print-sheet-wrapper flex justify-center overflow-x-auto rounded-2xl border border-stone-200 bg-stone-200/70 p-4 sm:p-6">
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top center',
                    marginBottom: `${(previewScale - 1) * 1180}px`,
                  }}
                >
                  <PricingSheet
                    sheetRef={sheetRef}
                    project={selectedProject}
                    unit={effectiveUnit}
                    paymentMethod={currentPaymentMethod}
                    pricing={pricing}
                    consultant={consultant}
                    quoteDate={quoteDate}
                    gifts={effectiveGifts}
                    layout={currentLayout}
                    floorPlan={currentFloorPlan}
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'inventory' && (
          <InventoryManager
            project={selectedProject}
            units={projectUnits}
            onAddUnit={(newUnit) => setUnits((prev) => [...prev, newUnit])}
            onUpdateUnit={(updated) =>
              setUnits((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
            }
            onDeleteUnit={(unitId) =>
              setUnits((prev) => prev.filter((u) => u.id !== unitId))
            }
            onImportUnits={(imported, replace) => {
              setUnits((prev) => {
                if (replace) {
                  return [
                    ...prev.filter((u) => u.projectId !== selectedProject.id),
                    ...imported,
                  ];
                }
                // Merge by code within project
                const existingMap = new Map(
                  prev
                    .filter((u) => u.projectId === selectedProject.id)
                    .map((u) => [u.code.toLowerCase(), u])
                );
                const others = prev.filter((u) => u.projectId !== selectedProject.id);
                imported.forEach((imp) => {
                  const prevUnit = existingMap.get(imp.code.toLowerCase());
                  if (prevUnit) {
                    existingMap.set(imp.code.toLowerCase(), {
                      ...prevUnit,
                      ...imp,
                      id: prevUnit.id,
                      pin: prevUnit.pin,
                      layoutId: prevUnit.layoutId || imp.layoutId,
                      floorPlanId: prevUnit.floorPlanId || imp.floorPlanId,
                    });
                  } else {
                    existingMap.set(imp.code.toLowerCase(), imp);
                  }
                });
                return [...others, ...Array.from(existingMap.values())];
              });
            }}
            onSelectForQuote={(unitId) => {
              setSelectedUnitId(unitId);
              setActiveTab('quote');
            }}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectManager
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={(id) => setSelectedProjectId(id)}
            onUpdateProject={(updated) =>
              setProjects((prev) =>
                prev.map((p) => (p.id === updated.id ? updated : p))
              )
            }
            onAddProject={handleAddProject}
            onDeleteProject={handleDeleteProject}
          />
        )}
      </main>
    </div>
  );
}

export default App;
