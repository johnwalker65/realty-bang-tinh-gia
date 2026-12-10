export type UnitStatus = 'available' | 'booking' | 'deposited' | 'signed';

export const UNIT_STATUS_META: Record<
  UnitStatus,
  { label: string; badgeClass: string; rowClass: string; shortTag: string }
> = {
  available: {
    label: 'Còn hàng',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    rowClass: 'hover:bg-amber-50/40',
    shortTag: '',
  },
  booking: {
    label: 'Giữ chỗ',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    rowClass: 'bg-amber-50/50 hover:bg-amber-50',
    shortTag: '[GIỮ CHỖ] ',
  },
  deposited: {
    label: 'Đã cọc',
    badgeClass: 'bg-red-600 text-white border-red-600',
    rowClass: 'bg-red-50/60 hover:bg-red-50',
    shortTag: '[ĐÃ CỌC] ',
  },
  signed: {
    label: 'Đã ký HĐMB',
    badgeClass: 'bg-indigo-600 text-white border-indigo-600',
    rowClass: 'bg-indigo-50/50 hover:bg-indigo-50',
    shortTag: '[ĐÃ KÝ HĐ] ',
  },
};

export interface SaleUser {
  name: string;
  phone: string;
}

export interface ActivityLogEntry {
  id: string;
  projectId: string;
  unitId: string;
  unitCode: string;
  action: string;
  fromStatus?: UnitStatus;
  toStatus?: UnitStatus;
  saleName: string;
  salePhone: string;
  createdAt: string; // ISO string
}

export interface ConsultantProfile {
  name: string;
  phone: string;
  showWatermark: boolean;
}

export interface DiscountItem {
  id: string;
  name: string;
  /** 'fixed' = trừ tiền mặt (VNĐ), 'percent' = giảm theo % */
  type: 'fixed' | 'percent';
  /** Số tiền VNĐ (nếu fixed) hoặc số % (ví dụ 2.5 cho 2.5%) */
  value: number;
  /** Áp dụng mặc định hay không */
  enabled: boolean;
  /** Nếu true: số tiền ưu đãi cố định đã gồm VAT (VD The Collection 688: 30tr, 60tr, 90tr gồm VAT) */
  includesVat?: boolean;
  /** Tùy chọn: tự động đổi mức tiền theo loại căn (Studio/1PN, 1PN+/2PN, 3PN/Dualkey) */
  unitTierValues?: {
    studio1pn: number;
    mid1pnPlus2pn: number;
    big3pn: number;
  };
}

export interface GiftItem {
  id: string;
  icon: string;
  text: string;
  enabled: boolean;
}

export type InstallmentKind =
  | 'deposit' // Đặt cọc (nằm trong đợt 1)
  | 'standard' // Đợt thanh toán bình thường (% trên giá gồm VAT)
  | 'handover' // Đợt bàn giao (có thể gộp VAT của đợt GCN)
  | 'maintenance' // Kinh phí bảo trì (2% trước VAT)
  | 'certificate'; // Đợt bàn giao GCN / sổ hồng (5% không gồm VAT nếu handover gộp VAT)

export interface PaymentInstallmentTemplate {
  id: string;
  label: string; // "1", "2", "3", "4" hoặc ""
  description: string; // Thời hạn thanh toán
  percent: number; // 0 cho đặt cọc, 10, 75, 2, 5...
  kind: InstallmentKind;
  /** Số tiền cố định: tiền đặt cọc, hoặc đợt thường thu đúng một số tiền (VD 118 triệu) */
  fixedAmount?: number;
  /** Nếu true: đợt này thu cho đủ `percent`% cộng dồn (trừ các đợt đã đóng) */
  isTopUp?: boolean;
}

export interface PaymentMethod {
  id: string;
  name: string;
  shortTitle: string; // Hiển thị ở tiêu đề bảng: VD "THANH TOÁN 20% ĐẾN KHI NHẬN NHÀ"
  /** Chiết khấu % đi kèm PTTT (VD: Chuẩn 2%, Nhanh 50% -> 9%, Nhanh 70% -> 12%) */
  discountPercent?: number;
  /** Nhãn chiết khấu PTTT hiển thị trong ô ưu đãi */
  discountLabel?: string;
  /** Nếu true: không áp dụng quà tặng Gói hoàn thiện nội thất An Cường (PTTT giãn 30T, 50% nhận nhà) */
  excludesFurnitureGift?: boolean;
  /** Nếu true: VAT của đợt GCN (5%) sẽ được gom vào đợt bàn giao, đợt GCN chỉ đóng 5% không gồm VAT */
  collectCertificateVatAtHandover: boolean;
  /** Nếu true: tiền đặt cọc trừ vào đợt 1 (standard đầu tiên) */
  deductDepositFromFirstStandard: boolean;
  installments: PaymentInstallmentTemplate[];
}

export interface LayoutTemplate {
  id: string;
  code: string; // VD: "D2"
  name: string; // VD: "LAYOUT MẪU D2"
  imageDataUrl: string; // Data URL ảnh upload hoặc SVG mẫu
}

export interface FloorPlanTemplate {
  id: string;
  name: string; // VD: "MẶT BẰNG TẦNG 06–22 · VIC-1"
  building: string; // VD: "VIC-1"
  imageDataUrl: string;
}

export interface FloorPin {
  /** Tọa độ phần trăm (0 - 100) so với ảnh mặt bằng */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ApartmentUnit {
  id: string;
  projectId: string;
  code: string; // VD: "C1.3-06-12"
  building: string; // VD: "VIC-1"
  block: string; // VD: "Block C1.3"
  floor: string; // VD: "Tầng 06"
  unitNumber: string; // VD: "Căn 12"
  unitType: string; // VD: "3PN Dual Key – 2WC"
  direction: string; // VD: "BẮC"
  view: string; // VD: "Phân Khu Glory Sky"
  builtArea: number; // DT tim tường (m²)
  usableArea: number; // DT thông thủy (m²)
  listPriceBeforeVat: number; // Giá CĐT trước VAT cho Người VN (VNĐ)
  foreignPriceBeforeVat?: number; // Giá CĐT trước VAT cho Người NN (VNĐ)
  status?: UnitStatus; // Còn hàng | Giữ chỗ | Đã cọc | Đã ký HĐMB
  updatedByName?: string;
  updatedByPhone?: string;
  updatedAt?: string; // ISO timestamp
  sheetUrl?: string; // Link Google Sheets bảng tính gốc
  layoutId?: string;
  floorPlanId?: string;
  pin?: FloorPin;
}

export interface ProjectConfig {
  id: string;
  name: string; // VD: "THE WIN CITY"
  subdivision: string; // VD: "PHÂN KHU VICTORY HEIGHTS"
  themePrimary: string; // Màu thương hiệu chính (vàng nâu đồng)
  themeAccent: string; // Màu ô ưu đãi (xanh lá)
  vatRate: number; // VD: 10 (%)
  landDeductionPerSqm: number; // Giá đất được trừ tính theo m² tim tường (VNĐ/m²), VD: 963404
  maintenanceFeeRate: number; // Kinh phí bảo trì %, VD: 2
  discounts: DiscountItem[];
  gifts: GiftItem[];
  paymentMethods: PaymentMethod[];
  layouts: LayoutTemplate[];
  floorPlans: FloorPlanTemplate[];
  legalNote: string;
}

export interface CalculatedInstallment {
  id: string;
  label: string;
  description: string;
  percentDisplay: string;
  amount: number;
  kind: InstallmentKind;
}

export interface PricingResult {
  listPriceBeforeVat: number;
  appliedDiscounts: Array<{
    id: string;
    name: string;
    amount: number;
  }>;
  totalDiscountAmount: number;
  totalDiscountPercent: number;
  contractPriceBeforeVat: number;
  landDeductionTotal: number;
  vatAmount: number;
  maintenanceFeeAmount: number;
  contractPriceWithVat: number;
  grandTotal: number;
  installments: CalculatedInstallment[];
}
