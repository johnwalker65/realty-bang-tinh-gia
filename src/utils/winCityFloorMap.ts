import { ApartmentUnit, FloorPin } from '../types';

/**
 * Tọa độ chính xác (% x, y, width, height) của toàn bộ 132 vị trí căn hộ
 * trên 2 bản vẽ mặt bằng thật trích xuất từ hồ sơ CĐT The Win City:
 * - VIC-1 (Tầng 06–22): Block C1.1 (24 căn), C1.2 (22 căn), C1.3 (20 căn) -> fp-vic1
 * - VIC-2 (Tầng 05–22): Block C2.1 (24 căn), C2.2 (22 căn), C2.3 (20 căn) -> fp-vic2
 */
export const WIN_CITY_UNIT_PINS: Record<string, Record<number, FloorPin>> = {
  'C1.3': {
    1: { x: 13.4, y: 39.4, width: 3.9, height: 6.4 },
    2: { x: 13.4, y: 45.8, width: 3.9, height: 6.4 },
    3: { x: 13.4, y: 52.2, width: 3.9, height: 10.4 },
    4: { x: 13.4, y: 62.6, width: 3.9, height: 10.6 },
    5: { x: 13.4, y: 73.2, width: 3.9, height: 17.5 },
    6: { x: 8.8, y: 73.2, width: 3.8, height: 17.5 },
    7: { x: 8.8, y: 63.7, width: 3.8, height: 9.5 },
    8: { x: 8.8, y: 54.2, width: 3.8, height: 9.5 },
    9: { x: 8.8, y: 44.5, width: 3.8, height: 9.7 },
    10: { x: 8.0, y: 38.2, width: 4.6, height: 6.3 },
    11: { x: 8.0, y: 27.6, width: 4.6, height: 10.6 },
    12: { x: 7.9, y: 11.2, width: 4.7, height: 14.2 },
    13: { x: 12.6, y: 11.2, width: 3.4, height: 14.2 },
    14: { x: 16.0, y: 11.2, width: 3.4, height: 14.2 },
    15: { x: 19.4, y: 11.2, width: 3.4, height: 14.2 },
    16: { x: 22.8, y: 11.2, width: 3.4, height: 14.2 },
    17: { x: 26.2, y: 11.2, width: 4.0, height: 14.2 },
    18: { x: 26.3, y: 27.6, width: 3.9, height: 14.5 },
    19: { x: 23.0, y: 27.6, width: 3.3, height: 13.0 },
    20: { x: 19.6, y: 27.6, width: 3.4, height: 13.0 },
  },
  'C1.2': {
    1: { x: 52.1, y: 11.2, width: 3.6, height: 14.2 },
    2: { x: 55.7, y: 11.2, width: 3.4, height: 14.2 },
    3: { x: 59.1, y: 11.2, width: 3.4, height: 14.2 },
    4: { x: 62.5, y: 11.2, width: 3.6, height: 14.2 },
    5: { x: 62.5, y: 27.6, width: 3.6, height: 14.5 },
    6: { x: 59.1, y: 27.6, width: 3.4, height: 14.5 },
    7: { x: 55.2, y: 42.8, width: 3.5, height: 14.2 },
    8: { x: 52.1, y: 42.8, width: 3.1, height: 13.0 },
    9: { x: 48.9, y: 42.8, width: 3.2, height: 13.0 },
    10: { x: 45.7, y: 42.8, width: 3.2, height: 13.0 },
    11: { x: 42.6, y: 42.8, width: 3.1, height: 13.0 },
    12: { x: 39.7, y: 42.8, width: 2.9, height: 12.6 },
    13: { x: 36.8, y: 42.8, width: 2.9, height: 12.6 },
    14: { x: 33.7, y: 42.8, width: 3.1, height: 13.0 },
    15: { x: 30.2, y: 42.8, width: 3.5, height: 14.2 },
    16: { x: 30.2, y: 27.6, width: 3.3, height: 13.0 },
    17: { x: 33.5, y: 27.6, width: 3.1, height: 13.0 },
    18: { x: 36.6, y: 27.6, width: 3.1, height: 13.0 },
    19: { x: 39.7, y: 27.6, width: 3.2, height: 13.0 },
    20: { x: 42.9, y: 27.6, width: 3.1, height: 13.0 },
    21: { x: 46.0, y: 27.6, width: 3.1, height: 13.0 },
    22: { x: 49.1, y: 27.6, width: 3.2, height: 13.0 },
  },
  'C1.1': {
    1: { x: 80.7, y: 27.6, width: 2.1, height: 12.8 },
    2: { x: 78.7, y: 27.6, width: 2.0, height: 12.8 },
    3: { x: 75.7, y: 27.6, width: 3.0, height: 12.8 },
    4: { x: 72.8, y: 27.6, width: 2.9, height: 12.8 },
    5: { x: 69.7, y: 27.6, width: 3.1, height: 13.0 },
    6: { x: 66.6, y: 27.6, width: 3.1, height: 13.0 },
    7: { x: 66.1, y: 12.4, width: 3.2, height: 13.0 },
    8: { x: 69.3, y: 12.4, width: 3.1, height: 13.0 },
    9: { x: 72.4, y: 12.4, width: 3.1, height: 13.0 },
    10: { x: 75.5, y: 12.4, width: 3.2, height: 13.0 },
    11: { x: 78.7, y: 12.4, width: 3.1, height: 13.0 },
    12: { x: 81.8, y: 12.4, width: 3.1, height: 13.0 },
    13: { x: 84.9, y: 12.4, width: 3.2, height: 13.0 },
    14: { x: 88.1, y: 11.2, width: 4.7, height: 14.2 },
    15: { x: 87.4, y: 27.6, width: 4.6, height: 9.8 },
    16: { x: 87.4, y: 37.4, width: 4.6, height: 7.1 },
    17: { x: 87.4, y: 44.5, width: 3.9, height: 9.7 },
    18: { x: 87.4, y: 54.2, width: 3.9, height: 9.5 },
    19: { x: 87.4, y: 63.7, width: 3.9, height: 9.5 },
    20: { x: 87.4, y: 73.2, width: 3.9, height: 17.5 },
    21: { x: 82.8, y: 73.2, width: 3.9, height: 17.5 },
    22: { x: 82.8, y: 63.7, width: 3.9, height: 9.5 },
    23: { x: 82.8, y: 49.5, width: 3.9, height: 14.2 },
    24: { x: 82.8, y: 40.4, width: 3.9, height: 9.1 },
  },
  'C2.1': {
    1: { x: 82.8, y: 53.6, width: 3.9, height: 9.1 },
    2: { x: 82.8, y: 39.4, width: 3.9, height: 14.2 },
    3: { x: 82.8, y: 29.7, width: 3.9, height: 9.7 },
    4: { x: 82.8, y: 12.0, width: 3.9, height: 17.7 },
    5: { x: 87.4, y: 12.0, width: 3.9, height: 17.7 },
    6: { x: 87.4, y: 29.7, width: 3.9, height: 9.7 },
    7: { x: 87.4, y: 39.4, width: 3.9, height: 9.5 },
    8: { x: 87.4, y: 48.9, width: 3.9, height: 9.5 },
    9: { x: 87.4, y: 58.4, width: 4.6, height: 7.0 },
    10: { x: 87.4, y: 65.4, width: 4.6, height: 9.8 },
    11: { x: 88.1, y: 77.5, width: 4.7, height: 14.0 },
    12: { x: 84.9, y: 77.5, width: 3.2, height: 13.0 },
    13: { x: 81.8, y: 77.5, width: 3.1, height: 13.0 },
    14: { x: 78.7, y: 77.5, width: 3.1, height: 13.0 },
    15: { x: 75.5, y: 77.5, width: 3.2, height: 13.0 },
    16: { x: 72.4, y: 77.5, width: 3.1, height: 13.0 },
    17: { x: 69.3, y: 77.5, width: 3.1, height: 13.0 },
    18: { x: 66.1, y: 77.5, width: 3.2, height: 13.0 },
    19: { x: 66.6, y: 62.3, width: 3.1, height: 13.0 },
    20: { x: 69.7, y: 62.3, width: 3.1, height: 13.0 },
    21: { x: 72.8, y: 62.5, width: 2.9, height: 12.8 },
    22: { x: 75.7, y: 62.5, width: 3.0, height: 12.8 },
    23: { x: 78.7, y: 62.5, width: 2.0, height: 12.8 },
    24: { x: 80.7, y: 62.5, width: 2.1, height: 12.8 },
  },
  'C2.2': {
    1: { x: 59.1, y: 60.8, width: 3.4, height: 14.5 },
    2: { x: 62.5, y: 60.8, width: 3.6, height: 14.5 },
    3: { x: 62.5, y: 77.5, width: 3.6, height: 14.0 },
    4: { x: 59.1, y: 77.5, width: 3.4, height: 14.0 },
    5: { x: 55.7, y: 77.5, width: 3.4, height: 14.0 },
    6: { x: 52.1, y: 77.5, width: 3.6, height: 14.0 },
    7: { x: 49.1, y: 62.5, width: 3.2, height: 13.0 },
    8: { x: 46.0, y: 62.5, width: 3.1, height: 13.0 },
    9: { x: 42.9, y: 62.5, width: 3.1, height: 13.0 },
    10: { x: 39.7, y: 62.5, width: 3.2, height: 13.0 },
    11: { x: 36.6, y: 62.5, width: 3.1, height: 13.0 },
    12: { x: 33.5, y: 62.5, width: 3.1, height: 13.0 },
    13: { x: 30.2, y: 62.5, width: 3.3, height: 13.0 },
    14: { x: 30.2, y: 46.0, width: 3.5, height: 14.2 },
    15: { x: 33.7, y: 47.4, width: 3.1, height: 12.8 },
    16: { x: 36.8, y: 47.6, width: 2.9, height: 12.6 },
    17: { x: 39.7, y: 47.6, width: 2.9, height: 12.6 },
    18: { x: 42.6, y: 47.4, width: 3.1, height: 12.8 },
    19: { x: 45.7, y: 47.4, width: 3.2, height: 12.8 },
    20: { x: 48.9, y: 47.4, width: 3.2, height: 12.8 },
    21: { x: 52.1, y: 47.4, width: 3.1, height: 12.8 },
    22: { x: 55.2, y: 46.0, width: 3.5, height: 14.2 },
  },
  'C2.3': {
    1: { x: 19.6, y: 62.3, width: 3.4, height: 13.0 },
    2: { x: 23.0, y: 62.3, width: 3.3, height: 13.0 },
    3: { x: 26.3, y: 60.8, width: 3.9, height: 14.5 },
    4: { x: 26.2, y: 77.5, width: 4.0, height: 14.0 },
    5: { x: 22.8, y: 77.5, width: 3.4, height: 14.0 },
    6: { x: 19.4, y: 77.5, width: 3.4, height: 14.0 },
    7: { x: 16.0, y: 77.5, width: 3.4, height: 14.0 },
    8: { x: 12.6, y: 77.5, width: 3.4, height: 14.0 },
    9: { x: 7.9, y: 77.5, width: 4.7, height: 14.0 },
    10: { x: 8.0, y: 64.7, width: 4.6, height: 10.6 },
    11: { x: 8.0, y: 58.4, width: 4.6, height: 6.3 },
    12: { x: 8.8, y: 48.9, width: 3.8, height: 9.5 },
    13: { x: 8.8, y: 39.4, width: 3.8, height: 9.5 },
    14: { x: 8.8, y: 29.7, width: 3.8, height: 9.7 },
    15: { x: 8.8, y: 12.0, width: 3.8, height: 17.7 },
    16: { x: 13.4, y: 12.0, width: 3.9, height: 17.7 },
    17: { x: 13.4, y: 29.7, width: 3.9, height: 10.4 },
    18: { x: 13.4, y: 40.1, width: 3.9, height: 10.6 },
    19: { x: 13.4, y: 50.7, width: 3.9, height: 6.4 },
    20: { x: 13.4, y: 57.1, width: 3.9, height: 6.4 },
  },
};

export interface WinCityAutoFloorMapping {
  building: 'VIC-1' | 'VIC-2';
  blockCode: string;
  unitIndex: number;
  floorPlanId: 'fp-vic1' | 'fp-vic2';
  pin?: FloorPin;
}

/**
 * Tự động phân tích mã căn The Win City (VD: "C1.3-06-12", "C2.1-12A-11", "C1.2-18-06")
 * để xác định mặt bằng chuẩn (fp-vic1 / fp-vic2) và tọa độ ô căn hộ chính xác.
 */
export function resolveWinCityAutoMapping(
  unitCode: string,
  blockText?: string,
  unitNumberText?: string
): WinCityAutoFloorMapping | null {
  const normalizedCode = (unitCode || '').trim().toUpperCase();

  // Match pattern like C1.3-06-12 or C2.1-12A-11 or C1.2-A-06
  const codeMatch = normalizedCode.match(/^(C[12]\.[123])[-_\s]+([0-9A-Z]+)[-_\s]+0*([0-9]{1,2})$/);
  let blockCode = codeMatch ? codeMatch[1] : '';
  let unitIdx = codeMatch ? parseInt(codeMatch[3], 10) : NaN;

  if (!blockCode && blockText) {
    const bm = blockText.toUpperCase().match(/(C[12]\.[123])/);
    if (bm) blockCode = bm[1];
  }
  if (Number.isNaN(unitIdx) && unitNumberText) {
    const um = unitNumberText.match(/([0-9]{1,2})/);
    if (um) unitIdx = parseInt(um[1], 10);
  }

  if (!blockCode || Number.isNaN(unitIdx)) return null;

  const isVic1 = blockCode.startsWith('C1.');
  const building = isVic1 ? 'VIC-1' : 'VIC-2';
  const floorPlanId = isVic1 ? 'fp-vic1' : 'fp-vic2';
  const pin = WIN_CITY_UNIT_PINS[blockCode]?.[unitIdx];

  return {
    building,
    blockCode,
    unitIndex: unitIdx,
    floorPlanId,
    pin: pin ? { ...pin } : undefined,
  };
}

function isLegacyPlaceholderPin(pin?: FloorPin): boolean {
  if (!pin) return false;
  return (
    (Math.abs(pin.x - 10.2) < 0.2 && Math.abs(pin.y - 8.1) < 0.2) ||
    (Math.abs(pin.x - 83.1) < 0.2 && Math.abs(pin.y - 76.3) < 0.2) ||
    (Math.abs(pin.x - 80.5) < 0.2 && Math.abs(pin.y - 40.5) < 0.2)
  );
}

/**
 * Chuẩn hóa dữ liệu mặt bằng & ghim vị trí cho căn hộ The Win City
 * (áp dụng cả khi đọc dữ liệu cũ từ localStorage hoặc đồng bộ từ Supabase).
 */
export function normalizeWinCityUnitFloorPlan(unit: ApartmentUnit): ApartmentUnit {
  if (unit.projectId !== 'proj-win-city') return unit;

  const auto = resolveWinCityAutoMapping(unit.code, unit.block, unit.unitNumber);
  if (!auto) return unit;

  const usesLegacyBlock12Default =
    unit.floorPlanId === 'fp-vic12-real' && isLegacyPlaceholderPin(unit.pin);

  const isWrongBuildingMasterPlan =
    (unit.floorPlanId === 'fp-vic1' && auto.floorPlanId === 'fp-vic2') ||
    (unit.floorPlanId === 'fp-vic2' && auto.floorPlanId === 'fp-vic1');

  const nextFloorPlanId =
    !unit.floorPlanId || usesLegacyBlock12Default || isWrongBuildingMasterPlan
      ? auto.floorPlanId
      : unit.floorPlanId;

  const isMasterPlan = nextFloorPlanId === 'fp-vic1' || nextFloorPlanId === 'fp-vic2';
  const needsAutoPin =
    isMasterPlan &&
    auto.pin &&
    (!unit.pin || isLegacyPlaceholderPin(unit.pin) || isWrongBuildingMasterPlan);

  const nextPin = needsAutoPin ? auto.pin : unit.pin;
  const nextBuilding = unit.building || auto.building;
  const nextBlock = unit.block || `Block ${auto.blockCode}`;

  if (
    nextFloorPlanId === unit.floorPlanId &&
    nextPin === unit.pin &&
    nextBuilding === unit.building &&
    nextBlock === unit.block
  ) {
    return unit;
  }

  return {
    ...unit,
    building: nextBuilding,
    block: nextBlock,
    floorPlanId: nextFloorPlanId,
    pin: nextPin,
  };
}
