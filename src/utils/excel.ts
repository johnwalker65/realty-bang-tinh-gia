import * as XLSX from 'xlsx';
import { ApartmentUnit, UNIT_STATUS_META, UnitStatus } from '../types';
import { normalizeWinCityUnitFloorPlan } from './winCityFloorMap';
import { normalizeCollection688Unit } from './collection688FloorMap';

export interface ExcelUnitRow {
  'Mã căn hộ': string;
  'Tòa': string;
  'Block': string;
  'Tầng': string;
  'Số nhà': string;
  'Loại căn hộ': string;
  'Hướng': string;
  'View': string;
  'Diện tích thông thuỷ (m2)': number;
  'Diện tích tim tường (m2)': number;
  'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người VN': number;
  'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người NN': number;
  'Tình trạng': string;
}

export function downloadExcelTemplate(units: ApartmentUnit[], projectName: string): void {
  const rows: ExcelUnitRow[] =
    units.length > 0
      ? units.map((u) => ({
          'Mã căn hộ': u.code,
          'Tòa': u.building,
          'Block': u.block,
          'Tầng': u.floor,
          'Số nhà': u.unitNumber,
          'Loại căn hộ': u.unitType,
          'Hướng': u.direction,
          'View': u.view,
          'Diện tích thông thuỷ (m2)': u.usableArea,
          'Diện tích tim tường (m2)': u.builtArea,
          'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người VN': u.listPriceBeforeVat,
          'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người NN':
            u.foreignPriceBeforeVat || Math.round(u.listPriceBeforeVat * 1.05),
          'Tình trạng':
            u.status && u.status !== 'available'
              ? UNIT_STATUS_META[u.status].label
              : '',
        }))
      : [
          {
            'Mã căn hộ': 'C1.3-06-12',
            'Tòa': 'VIC-1',
            'Block': 'Block C1.3',
            'Tầng': 'Tầng 06',
            'Số nhà': 'Căn 12',
            'Loại căn hộ': '3PN Dual Key – 2WC',
            'Hướng': 'BẮC',
            'View': 'Phân Khu Glory Sky',
            'Diện tích thông thuỷ (m2)': 77.4,
            'Diện tích tim tường (m2)': 85.5,
            'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người VN': 3277000000,
            'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người NN': 3440850000,
            'Tình trạng': '',
          },
        ];

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 15 },
    { wch: 10 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 22 },
    { wch: 10 },
    { wch: 28 },
    { wch: 22 },
    { wch: 22 },
    { wch: 24 },
    { wch: 24 },
    { wch: 12 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'BangHang');
  const safeName = projectName.replace(/[^a-zA-Z0-9_-]+/g, '_');
  XLSX.writeFile(wb, `BangHang_${safeName || 'Mau'}.xlsx`);
}

function parseNumber(val: unknown): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    // Hỗ trợ cả "3.277.000.000", "3,277,000,000", "85,5", "85.5"
    const trimmed = val.trim().replace(/\s+/g, '');
    if (!trimmed) return 0;
    // Nếu có nhiều dấu chấm (VD 3.277.000.000) thì xóa dấu chấm
    if ((trimmed.match(/\./g) || []).length > 1) {
      return Number(trimmed.replace(/\./g, '').replace(',', '.')) || 0;
    }
    // Nếu có nhiều dấu phẩy (VD 3,277,000,000) thì xóa dấu phẩy
    if ((trimmed.match(/,/g) || []).length > 1) {
      return Number(trimmed.replace(/,/g, '')) || 0;
    }
    // Một dấu phẩy làm thập phân (85,5)
    if (trimmed.includes(',') && !trimmed.includes('.')) {
      const parts = trimmed.split(',');
      if (parts[1].length <= 2) {
        return Number(trimmed.replace(',', '.')) || 0;
      }
      return Number(trimmed.replace(',', '')) || 0;
    }
    return Number(trimmed.replace(/,/g, '')) || 0;
  }
  return 0;
}

function pickField(row: Record<string, unknown>, keys: string[]): unknown {
  const rowKeys = Object.keys(row);
  for (const k of keys) {
    const found = rowKeys.find(
      (rk) => rk.trim().toLowerCase() === k.trim().toLowerCase()
    );
    if (found !== undefined && row[found] !== undefined && row[found] !== '') {
      return row[found];
    }
  }
  return '';
}

export async function parseUnitsFromExcel(
  file: File,
  projectId: string,
  defaultLayoutId?: string,
  defaultFloorPlanId?: string
): Promise<ApartmentUnit[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
    defval: '',
  });

  const units: ApartmentUnit[] = [];
  rawRows.forEach((row, index) => {
    const code = String(
      pickField(row, ['Mã căn', 'Ma can', 'Code', 'Mã căn hộ'])
    ).trim();
    if (!code) return;

    const rawBuilding = String(pickField(row, ['Tòa', 'Toa', 'Building'])).trim();
    const rawBlock = String(pickField(row, ['Block', 'Tháp', 'Thap'])).trim();
    let building = rawBuilding;
    let block = rawBlock;
    // Nếu cột Tòa là "C1.2", "C1.3" hoặc "C2.1" và chưa có Block -> tự map VIC-1 / VIC-2 + Block
    if (!block && /^C1\./i.test(rawBuilding)) {
      building = 'VIC-1';
      block = `Block ${rawBuilding}`;
    } else if (!block && /^C2\./i.test(rawBuilding)) {
      building = 'VIC-2';
      block = `Block ${rawBuilding}`;
    }

    const rawFloor = String(pickField(row, ['Tầng', 'Tang', 'Floor'])).trim();
    const floor = rawFloor
      ? /^tầng/i.test(rawFloor)
        ? rawFloor
        : `Tầng ${rawFloor.length === 1 ? `0${rawFloor}` : rawFloor}`
      : '';

    const rawUnitNum = String(
      pickField(row, ['Số nhà', 'So nha', 'Số căn', 'So can', 'Căn', 'Unit'])
    ).trim();
    const unitNumber = rawUnitNum
      ? /^căn/i.test(rawUnitNum)
        ? rawUnitNum
        : `Căn ${rawUnitNum.length === 1 ? `0${rawUnitNum}` : rawUnitNum}`
      : '';

    const unitType = String(
      pickField(row, ['Loại căn hộ', 'Loại căn', 'Loai can', 'Type', 'Phân loại'])
    ).trim();
    const direction = String(pickField(row, ['Hướng', 'Huong', 'Direction'])).trim();
    const view = String(pickField(row, ['View', 'Tầm nhìn'])).trim();
    const builtArea = parseNumber(
      pickField(row, [
        'Diện tích tim tường (m2)',
        'DT tim tường (m2)',
        'DT tim tường',
        'DT tim tuong',
        'Diện tích tim tường',
        'Built Area',
      ])
    );
    const usableArea = parseNumber(
      pickField(row, [
        'Diện tích thông thuỷ (m2)',
        'Diện tích thông thủy (m2)',
        'DT thông thủy (m2)',
        'DT thông thủy',
        'DT thong thuy',
        'Diện tích thông thủy',
        'Usable Area',
      ])
    );
    const listPriceBeforeVat = parseNumber(
      pickField(row, [
        'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người VN',
        'Giá CĐT trước VAT (VNĐ)',
        'Giá CĐT trước VAT',
        'Giá CĐT',
        'Giá trước VAT',
        'Gia CDT',
        'Price',
      ])
    );
    const foreignPriceBeforeVat = parseNumber(
      pickField(row, [
        'Giá trị Căn hộ (chưa VAT & KPBT) dành cho Người NN',
        'Giá Người NN',
        'Foreign Price',
      ])
    );
    const rawStatus = String(pickField(row, ['Tình trạng', 'Tinh trang', 'Status'])).trim();
    let status: UnitStatus = 'available';
    if (/hđ|hd|ký|ky|signed/i.test(rawStatus)) {
      status = 'signed';
    } else if (/cọc|coc|bán|ban|deposit/i.test(rawStatus)) {
      status = 'deposited';
    } else if (/giữ|giu|book|lock/i.test(rawStatus)) {
      status = 'booking';
    }

    units.push(
      normalizeCollection688Unit(
        normalizeWinCityUnitFloorPlan({
          id: `unit-imp-${Date.now()}-${index}`,
          projectId,
          code,
          building,
          block,
          floor,
          unitNumber,
          unitType: unitType || '2PN – 2WC',
          direction,
          view,
          builtArea: builtArea || 70,
          usableArea: usableArea || 64,
          listPriceBeforeVat: listPriceBeforeVat || 2_500_000_000,
          foreignPriceBeforeVat:
            foreignPriceBeforeVat || Math.round((listPriceBeforeVat || 2_500_000_000) * 1.05),
          status,
          layoutId: defaultLayoutId,
          floorPlanId: defaultFloorPlanId,
        })
      )
    );
  });

  return units;
}
