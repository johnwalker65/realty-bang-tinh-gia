import { ApartmentUnit, FloorPin } from '../types';

/**
 * Tọa độ ô căn hộ trên mặt bằng tầng điển hình (Tầng 10, 11–20, 23–34, 35–37, 38)
 * của dự án The Collection 688.
 */
const TYPICAL_PINS: Record<string, FloorPin> = {
  '01': { x: 32.6, y: 34.6, width: 6.7, height: 14.6 },
  '02': { x: 39.3, y: 34.6, width: 8.7, height: 14.6 },
  '03': { x: 48.0, y: 34.6, width: 9.4, height: 14.6 },
  '5A': { x: 57.4, y: 34.6, width: 8.9, height: 14.6 },
  '05': { x: 66.3, y: 34.6, width: 6.7, height: 14.6 },
  '06': { x: 73.0, y: 34.6, width: 6.6, height: 14.6 },
  '07': { x: 79.6, y: 34.6, width: 9.4, height: 14.6 },
  '08': { x: 80.5, y: 52.8, width: 8.4, height: 17.5 },
  '09': { x: 78.3, y: 70.3, width: 10.6, height: 15.0 },
  '10': { x: 67.6, y: 70.3, width: 10.7, height: 15.0 },
  '11': { x: 57.4, y: 52.8, width: 8.9, height: 14.8 },
  '12': { x: 48.2, y: 52.8, width: 9.2, height: 14.8 },
  '12A': { x: 39.3, y: 52.8, width: 8.9, height: 14.8 },
  '14': { x: 29.8, y: 52.8, width: 9.5, height: 14.8 },
  '15': { x: 20.7, y: 52.8, width: 9.1, height: 14.8 },
  '16': { x: 10.2, y: 52.8, width: 10.5, height: 14.5 },
  '17': { x: 10.0, y: 31.2, width: 8.3, height: 18.0 },
  '18': { x: 10.2, y: 16.5, width: 10.5, height: 14.5 },
  '19': { x: 20.7, y: 16.5, width: 9.1, height: 14.5 },
  '20': { x: 29.8, y: 16.5, width: 9.3, height: 14.5 },
};

const FLOOR_5A_8_PINS: Record<string, FloorPin> = {
  '01': { x: 32.6, y: 34.6, width: 6.4, height: 14.6 },
  '02': { x: 39.0, y: 34.6, width: 5.8, height: 14.6 },
  '03': { x: 44.8, y: 34.6, width: 6.6, height: 14.6 },
  '5A': { x: 51.4, y: 34.6, width: 6.0, height: 14.6 },
  '05': { x: 57.4, y: 34.6, width: 8.9, height: 14.6 },
  '06': { x: 66.3, y: 34.6, width: 6.7, height: 14.6 },
  '07': { x: 73.0, y: 34.6, width: 6.6, height: 14.6 },
  '08': { x: 79.6, y: 34.6, width: 9.4, height: 14.6 },
  '09': { x: 80.5, y: 52.8, width: 8.4, height: 17.5 },
  '10': { x: 78.3, y: 70.3, width: 10.6, height: 15.0 },
  '11': { x: 67.6, y: 70.3, width: 10.7, height: 15.0 },
  '12': { x: 57.4, y: 52.8, width: 8.9, height: 28.8 },
  '12A': { x: 48.2, y: 52.8, width: 9.2, height: 28.8 },
  '14': { x: 39.3, y: 52.8, width: 8.9, height: 28.8 },
  '15': { x: 29.8, y: 52.8, width: 9.5, height: 28.8 },
  '16': { x: 20.7, y: 52.8, width: 9.1, height: 28.8 },
  '17': { x: 10.2, y: 52.8, width: 10.5, height: 28.8 },
  '18': { x: 10.0, y: 31.2, width: 8.3, height: 18.0 },
  '19': { x: 10.2, y: 16.5, width: 10.5, height: 14.5 },
  '20': { x: 20.7, y: 16.5, width: 9.1, height: 14.5 },
  '21': { x: 29.8, y: 16.5, width: 9.3, height: 14.5 },
};

const FLOOR_21_PINS: Record<string, FloorPin> = {
  '01': { x: 10.0, y: 31.2, width: 8.3, height: 18.0 },
  '02': { x: 10.2, y: 16.5, width: 10.5, height: 14.5 },
  '03': { x: 20.7, y: 16.5, width: 9.1, height: 14.5 },
  '5A': { x: 29.8, y: 16.5, width: 9.3, height: 14.5 },
  '05': { x: 66.3, y: 34.6, width: 6.7, height: 14.6 },
  '06': { x: 73.0, y: 34.6, width: 6.6, height: 14.6 },
  '07': { x: 79.6, y: 34.6, width: 9.4, height: 14.6 },
  '08': { x: 80.5, y: 52.8, width: 8.4, height: 17.5 },
  '09': { x: 78.3, y: 70.3, width: 10.6, height: 15.0 },
  '10': { x: 67.6, y: 70.3, width: 10.7, height: 15.0 },
};

const FLOOR_22_PINS: Record<string, FloorPin> = {
  '01': TYPICAL_PINS['01'],
  '02': TYPICAL_PINS['02'],
  '03': TYPICAL_PINS['03'],
  '5A': TYPICAL_PINS['5A'],
  '05': TYPICAL_PINS['05'],
  '06': TYPICAL_PINS['06'],
  '07': TYPICAL_PINS['07'],
  '08': TYPICAL_PINS['08'],
  '09': TYPICAL_PINS['09'],
  '10': TYPICAL_PINS['11'],
  '11': TYPICAL_PINS['12'],
  '12': TYPICAL_PINS['12A'],
  '12A': TYPICAL_PINS['14'],
  '14': TYPICAL_PINS['15'],
  '15': TYPICAL_PINS['16'],
  '16': TYPICAL_PINS['17'],
  '17': TYPICAL_PINS['19'],
  '18': TYPICAL_PINS['20'],
};

const FLOOR_39_PINS: Record<string, FloorPin> = {
  '01': { x: 6.4, y: 16.5, width: 13.0, height: 32.5 },
  '02': { x: 19.4, y: 16.5, width: 18.8, height: 14.8 },
  '03': { x: 30.8, y: 34.6, width: 19.6, height: 14.6 },
  '5A': { x: 50.4, y: 34.6, width: 17.6, height: 14.6 },
  '05': { x: 68.0, y: 34.6, width: 24.5, height: 14.6 },
  '06': { x: 79.6, y: 52.8, width: 12.9, height: 32.5 },
  '07': { x: 47.8, y: 52.8, width: 20.0, height: 14.8 },
  '08': { x: 27.8, y: 52.8, width: 20.0, height: 14.8 },
  '09': { x: 6.4, y: 52.8, width: 21.4, height: 14.8 },
};

function normalizeSlot(rawSlot: string): string {
  const s = rawSlot.trim().toUpperCase();
  if (s === '5A' || s === '12A') return s;
  const n = parseInt(s, 10);
  if (!Number.isNaN(n)) return n < 10 ? `0${n}` : `${n}`;
  return s;
}

export function resolveCollection688FloorPlanAndPin(
  code: string
): { floorPlanId: string; pin?: FloorPin } | null {
  const m = (code || '').trim().toUpperCase().match(/^([0-9A-Z]+)[-_\s]+([0-9A-Z]+)$/);
  if (!m) return null;
  const fl = m[1];
  const slot = normalizeSlot(m[2]);

  if (fl === '5A' || fl === '05' || fl === '5' || fl === '06' || fl === '6' || fl === '07' || fl === '7' || fl === '08' || fl === '8') {
    return { floorPlanId: 'tc688-fp-5a-8', pin: FLOOR_5A_8_PINS[slot] };
  }
  if (fl === '10') {
    return { floorPlanId: 'tc688-fp-10', pin: TYPICAL_PINS[slot] };
  }
  if (fl === '12A') {
    return { floorPlanId: 'tc688-fp-11-20', pin: TYPICAL_PINS[slot] };
  }
  const num = parseInt(fl, 10);
  if (Number.isNaN(num)) return null;

  if (num === 1) {
    return { floorPlanId: 'tc688-fp-5a-8' };
  }
  if (num === 9) {
    return { floorPlanId: 'tc688-fp-9' };
  }
  if (num >= 11 && num <= 20) {
    return { floorPlanId: 'tc688-fp-11-20', pin: TYPICAL_PINS[slot] };
  }
  if (num === 21) {
    return { floorPlanId: 'tc688-fp-21', pin: FLOOR_21_PINS[slot] };
  }
  if (num === 22) {
    return { floorPlanId: 'tc688-fp-22', pin: FLOOR_22_PINS[slot] };
  }
  if (num >= 23 && num <= 34) {
    return { floorPlanId: 'tc688-fp-23-34', pin: TYPICAL_PINS[slot] };
  }
  if (num >= 35 && num <= 37) {
    return { floorPlanId: 'tc688-fp-35-37', pin: TYPICAL_PINS[slot] };
  }
  if (num === 38) {
    return { floorPlanId: 'tc688-fp-38', pin: TYPICAL_PINS[slot] };
  }
  if (num === 39) {
    return { floorPlanId: 'tc688-fp-39', pin: FLOOR_39_PINS[slot] };
  }
  return null;
}

export function resolveCollection688LayoutId(
  unitType: string,
  builtArea: number
): string {
  const t = (unitType || '').toLowerCase();
  if (t.includes('sân vườn')) {
    return t.includes('3pn') ? 'tc688-layout-3pn-sv' : 'tc688-layout-2pn-sv';
  }
  if (t.includes('3pn') || t.includes('duplex') || t.includes('penthouse')) {
    return 'tc688-layout-3pn';
  }
  if (t.includes('1pn')) {
    return 'tc688-layout-1pn';
  }
  // 2PN góc (~80.9 m2) vs 2PN điển hình (67-77 m2)
  if (builtArea >= 79.5) {
    return 'tc688-layout-2pn-goc';
  }
  return 'tc688-layout-2pn';
}

export function normalizeCollection688Unit(unit: ApartmentUnit): ApartmentUnit {
  if (unit.projectId !== 'proj-collection-688') return unit;
  // Shophouse chưa có layout & mặt bằng tầng: để trống (gỡ cả hình đã gán tự động trước đây,
  // giữ nguyên hình do Admin tự tải lên)
  if (/shophouse/i.test(unit.unitType)) {
    const autoPlan = unit.floorPlanId?.startsWith('tc688-fp-');
    const autoLayout = unit.layoutId?.startsWith('tc688-layout-');
    if (!autoPlan && !autoLayout) return unit;
    return {
      ...unit,
      floorPlanId: autoPlan ? undefined : unit.floorPlanId,
      pin: autoPlan ? undefined : unit.pin,
      layoutId: autoLayout ? undefined : unit.layoutId,
    };
  }
  const resolved = resolveCollection688FloorPlanAndPin(unit.code);
  const nextFloorPlanId = unit.floorPlanId || resolved?.floorPlanId;
  const nextPin = unit.pin || resolved?.pin;
  const nextLayoutId =
    unit.layoutId || resolveCollection688LayoutId(unit.unitType, unit.builtArea);

  if (
    nextFloorPlanId === unit.floorPlanId &&
    nextPin === unit.pin &&
    nextLayoutId === unit.layoutId
  ) {
    return unit;
  }

  return {
    ...unit,
    floorPlanId: nextFloorPlanId,
    pin: nextPin,
    layoutId: nextLayoutId,
  };
}
