import React, { useRef, useState } from 'react';
import {
  ApartmentUnit,
  ProjectConfig,
  UNIT_STATUS_META,
  UnitStatus,
} from '../types';
import { formatNumberVN, formatVND } from '../utils/calculator';
import { downloadExcelTemplate, parseUnitsFromExcel } from '../utils/excel';
import { normalizeWinCityUnitFloorPlan } from '../utils/winCityFloorMap';
import { normalizeCollection688Unit } from '../utils/collection688FloorMap';
import { FloorPlanPinEditor } from './FloorPlanPinEditor';
import { formatTimeVN } from './SyncAndLogModal';
import {
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface InventoryManagerProps {
  project: ProjectConfig;
  units: ApartmentUnit[];
  onAddUnit: (unit: ApartmentUnit) => void;
  onUpdateUnit: (unit: ApartmentUnit) => void;
  onQuickStatusChange: (unitId: string, nextStatus: UnitStatus) => void;
  onDeleteUnit: (unitId: string) => void;
  onImportUnits: (units: ApartmentUnit[], replaceProjectUnits: boolean) => void;
  onSelectForQuote: (unitId: string) => void;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({
  project,
  units,
  onAddUnit,
  onUpdateUnit,
  onQuickStatusChange,
  onDeleteUnit,
  onImportUnits,
  onSelectForQuote,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UnitStatus>('all');
  const [visibleLimit, setVisibleLimit] = useState(60);
  const [editingUnit, setEditingUnit] = useState<ApartmentUnit | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const countByStatus = {
    available: units.filter((u) => (u.status || 'available') === 'available').length,
    booking: units.filter((u) => u.status === 'booking').length,
    deposited: units.filter((u) => u.status === 'deposited').length,
    signed: units.filter((u) => u.status === 'signed').length,
  };

  const filtered = units.filter((u) => {
    const st: UnitStatus = u.status || 'available';
    if (statusFilter !== 'all' && st !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.code.toLowerCase().includes(q) ||
      u.building.toLowerCase().includes(q) ||
      u.block.toLowerCase().includes(q) ||
      u.floor.toLowerCase().includes(q) ||
      u.unitType.toLowerCase().includes(q) ||
      u.direction.toLowerCase().includes(q) ||
      u.view.toLowerCase().includes(q) ||
      (u.updatedByName || '').toLowerCase().includes(q)
    );
  });

  const visibleRows = filtered.slice(0, visibleLimit);

  const openCreateModal = () => {
    setIsNew(true);
    setEditingUnit({
      id: `unit-${Date.now()}`,
      projectId: project.id,
      code: '',
      building: project.floorPlans[0]?.building || 'VIC-1',
      block: 'Block C1.3',
      floor: 'Tầng 08',
      unitNumber: 'Căn 05',
      unitType: '2PN – 2WC',
      direction: 'ĐÔNG NAM',
      view: 'Nội khu hồ bơi',
      builtArea: 72.5,
      usableArea: 66.2,
      listPriceBeforeVat: 2_850_000_000,
      layoutId: project.layouts[0]?.id,
      floorPlanId: project.floorPlans[0]?.id,
    });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit || !editingUnit.code.trim()) return;
    const normalized = normalizeCollection688Unit(
      normalizeWinCityUnitFloorPlan(editingUnit)
    );
    if (isNew) {
      onAddUnit(normalized);
    } else {
      onUpdateUnit(normalized);
    }
    setEditingUnit(null);
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseUnitsFromExcel(
        file,
        project.id,
        project.layouts[0]?.id,
        project.floorPlans[0]?.id
      );
      if (parsed.length === 0) {
        setImportNotice('Không tìm thấy dòng dữ liệu hợp lệ (cần cột "Mã căn").');
      } else {
        onImportUnits(parsed, false);
        setImportNotice(`Đã import thành công ${parsed.length} căn vào dự án ${project.name}!`);
      }
    } catch {
      setImportNotice('Lỗi đọc file Excel. Vui lòng dùng đúng định dạng .xlsx / .xls / .csv.');
    } finally {
      e.target.value = '';
    }
  };

  const selectedFloorPlan = editingUnit
    ? project.floorPlans.find((fp) => fp.id === editingUnit.floorPlanId)
    : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-stone-900">
            Bảng hàng dự án: <span style={{ color: project.themePrimary }}>{project.name}</span>
          </h2>
          <p className="text-xs text-stone-500">
            Tổng {units.length} căn hộ · Hỗ trợ import bảng hàng từ Excel và ghim tọa độ trực tiếp
            trên mặt bằng tầng
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadExcelTemplate(units, project.name)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Download className="h-4 w-4 text-emerald-700" />
            Tải Excel mẫu / Xuất Excel
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Upload className="h-4 w-4" />
            Import Excel (.xlsx)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleExcelUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            style={{ backgroundColor: project.themePrimary }}
          >
            <Plus className="h-4 w-4" />
            Thêm căn mới
          </button>
        </div>
      </div>

      {importNotice && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <span className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            {importNotice}
          </span>
          <button type="button" onClick={() => setImportNotice(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search + Table */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 p-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleLimit(60);
              }}
              placeholder="Tìm theo mã căn (VD: 29-18), tầng, loại căn, hướng..."
              className="w-full rounded-lg border border-stone-300 py-1.5 pl-9 pr-3 text-sm focus:border-amber-700 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                ['all', `Tất cả (${units.length})`],
                ['available', `Còn hàng (${countByStatus.available})`],
                ['booking', `Giữ chỗ (${countByStatus.booking})`],
                ['deposited', `Đã cọc (${countByStatus.deposited})`],
                ['signed', `Đã ký HĐ (${countByStatus.signed})`],
              ] as Array<['all' | UnitStatus, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatusFilter(key);
                  setVisibleLimit(60);
                }}
                className={`rounded-full px-2.5 py-1 font-semibold transition ${
                  statusFilter === key
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Mã căn</th>
                <th className="px-4 py-3 font-semibold">Tòa / Block / Tầng</th>
                <th className="px-4 py-3 font-semibold">Loại căn &amp; Hướng</th>
                <th className="px-4 py-3 font-semibold text-right">DT Tim / TT</th>
                <th className="px-4 py-3 font-semibold text-right">Giá VN / NN (chưa VAT)</th>
                <th className="px-4 py-3 font-semibold text-center">Trạng thái &amp; Người cập nhật</th>
                <th className="px-4 py-3 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {visibleRows.map((u) => {
                const st: UnitStatus = u.status || 'available';
                const meta = UNIT_STATUS_META[st];
                return (
                <tr key={u.id} className={meta.rowClass}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-stone-900">{u.code}</div>
                    {u.pin && (
                      <span className="text-[10px] font-medium text-emerald-700">
                        ● Đã ghim mặt bằng
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-700">
                    <div className="font-medium">
                      {[u.building, u.block].filter(Boolean).join(' · ')}
                    </div>
                    <div className="text-stone-500">
                      {[u.floor, u.unitNumber].filter(Boolean).join(' · ')}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-700">
                    <div className="font-medium">{u.unitType}</div>
                    <div className="text-stone-500">
                      {[u.direction, u.view].filter(Boolean).join(' · ')}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-xs tabular-nums">
                    <div className="font-semibold">{formatNumberVN(u.builtArea, 2)} m²</div>
                    <div className="text-stone-500">{formatNumberVN(u.usableArea, 2)} m²</div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <div className="font-bold text-stone-900">
                      {formatVND(u.listPriceBeforeVat)} đ
                    </div>
                    <div className="text-[11px] text-stone-500">
                      NN: {formatVND(u.foreignPriceBeforeVat || Math.round(u.listPriceBeforeVat * 1.05))} đ
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <select
                      value={st}
                      onChange={(e) => onQuickStatusChange(u.id, e.target.value as UnitStatus)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold focus:outline-none ${meta.badgeClass}`}
                    >
                      <option value="available" className="bg-white text-stone-900">
                        Còn hàng
                      </option>
                      <option value="booking" className="bg-white text-stone-900">
                        Giữ chỗ
                      </option>
                      <option value="deposited" className="bg-white text-stone-900">
                        Đã cọc
                      </option>
                      <option value="signed" className="bg-white text-stone-900">
                        Đã ký HĐMB
                      </option>
                    </select>
                    {u.updatedByName && (
                      <div className="mt-1 text-[10px] leading-tight text-stone-500">
                        <strong className="text-stone-700">{u.updatedByName}</strong>
                        {u.updatedAt ? ` · ${formatTimeVN(u.updatedAt)}` : ''}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectForQuote(u.id)}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
                        style={{ backgroundColor: project.themePrimary }}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Tạo phiếu
                      </button>
                      {u.sheetUrl && (
                        <a
                          href={u.sheetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                          title="Mở Google Sheets gốc"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setIsNew(false);
                          setEditingUnit({ ...u });
                        }}
                        className="rounded-md border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100"
                        title="Sửa & ghim vị trí"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Xóa căn ${u.code}?`)) {
                            onDeleteUnit(u.id);
                          }
                        }}
                        className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        title="Xóa căn"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-stone-500">
                    Chưa có căn hộ nào phù hợp. Hãy bấm "Thêm căn mới" hoặc "Import Excel".
                  </td>
                </tr>
              )}
              {filtered.length > visibleLimit && (
                <tr>
                  <td colSpan={7} className="bg-stone-50 px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((n) => n + 100)}
                      className="rounded-lg border border-stone-300 bg-white px-4 py-1.5 text-xs font-bold text-stone-700 shadow-sm hover:bg-stone-100"
                    >
                      Đang hiển thị {visibleRows.length}/{filtered.length} căn — Bấm xem thêm 100 căn
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Unit */}
      {editingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveModal}
            className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
              <h3 className="text-base font-bold text-stone-900">
                {isNew ? 'Thêm căn hộ mới' : `Chỉnh sửa căn ${editingUnit.code}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUnit(null)}
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Mã căn *</span>
                  <input
                    required
                    value={editingUnit.code}
                    onChange={(e) => setEditingUnit({ ...editingUnit, code: e.target.value })}
                    placeholder="VD: C1.3-06-12"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Tòa</span>
                  <input
                    value={editingUnit.building}
                    onChange={(e) => setEditingUnit({ ...editingUnit, building: e.target.value })}
                    placeholder="VD: VIC-1"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Block</span>
                  <input
                    value={editingUnit.block}
                    onChange={(e) => setEditingUnit({ ...editingUnit, block: e.target.value })}
                    placeholder="VD: Block C1.3"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Tầng</span>
                  <input
                    value={editingUnit.floor}
                    onChange={(e) => setEditingUnit({ ...editingUnit, floor: e.target.value })}
                    placeholder="VD: Tầng 06"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Số căn</span>
                  <input
                    value={editingUnit.unitNumber}
                    onChange={(e) => setEditingUnit({ ...editingUnit, unitNumber: e.target.value })}
                    placeholder="VD: Căn 12"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Loại căn</span>
                  <input
                    value={editingUnit.unitType}
                    onChange={(e) => setEditingUnit({ ...editingUnit, unitType: e.target.value })}
                    placeholder="VD: 3PN Dual Key – 2WC"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Hướng</span>
                  <input
                    value={editingUnit.direction}
                    onChange={(e) => setEditingUnit({ ...editingUnit, direction: e.target.value })}
                    placeholder="VD: BẮC"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs sm:col-span-2">
                  <span className="font-semibold text-stone-700">View</span>
                  <input
                    value={editingUnit.view}
                    onChange={(e) => setEditingUnit({ ...editingUnit, view: e.target.value })}
                    placeholder="VD: Phân Khu Glory Sky"
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">DT tim tường (m²)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={editingUnit.builtArea}
                    onChange={(e) =>
                      setEditingUnit({ ...editingUnit, builtArea: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">DT thông thủy (m²)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={editingUnit.usableArea}
                    onChange={(e) =>
                      setEditingUnit({ ...editingUnit, usableArea: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Giá CĐT Người VN (VNĐ)</span>
                  <input
                    type="number"
                    step="1000000"
                    value={editingUnit.listPriceBeforeVat}
                    onChange={(e) =>
                      setEditingUnit({
                        ...editingUnit,
                        listPriceBeforeVat: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-bold"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Giá CĐT Người NN (VNĐ)</span>
                  <input
                    type="number"
                    step="1000000"
                    value={
                      editingUnit.foreignPriceBeforeVat ||
                      Math.round(editingUnit.listPriceBeforeVat * 1.05)
                    }
                    onChange={(e) =>
                      setEditingUnit({
                        ...editingUnit,
                        foreignPriceBeforeVat: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-bold"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Tình trạng</span>
                  <select
                    value={editingUnit.status || 'available'}
                    onChange={(e) =>
                      setEditingUnit({
                        ...editingUnit,
                        status: e.target.value as UnitStatus,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  >
                    <option value="available">Còn hàng</option>
                    <option value="booking">Giữ chỗ</option>
                    <option value="deposited">Đã cọc</option>
                    <option value="signed">Đã ký HĐMB</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-stone-700">Mẫu Layout 3D</span>
                  <select
                    value={editingUnit.layoutId || ''}
                    onChange={(e) =>
                      setEditingUnit({ ...editingUnit, layoutId: e.target.value || undefined })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  >
                    <option value="">-- Không chọn --</option>
                    {project.layouts.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs sm:col-span-2">
                  <span className="font-semibold text-stone-700">Mặt bằng tầng</span>
                  <select
                    value={editingUnit.floorPlanId || ''}
                    onChange={(e) =>
                      setEditingUnit({ ...editingUnit, floorPlanId: e.target.value || undefined })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                  >
                    <option value="">-- Không chọn --</option>
                    {project.floorPlans.map((fp) => (
                      <option key={fp.id} value={fp.id}>
                        {fp.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {selectedFloorPlan && (
                <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                  <FloorPlanPinEditor
                    imageDataUrl={selectedFloorPlan.imageDataUrl}
                    unitCode={editingUnit.code || 'MÃ CĂN'}
                    pin={editingUnit.pin}
                    onChange={(pin) => setEditingUnit({ ...editingUnit, pin })}
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-stone-200 bg-stone-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingUnit(null)}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                style={{ backgroundColor: project.themePrimary }}
              >
                Lưu thông tin căn
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
