import { ProjectConfig } from '../types';

/** Phong cách riêng của từng dự án, dùng cho cả ảnh phiếu giá và giao diện app. */
export interface ProjectTheme {
  primary: string;
  /** Nền ô ưu đãi */
  accent: string;
  /** Chữ quà tặng */
  giftText: string;
  sheetBg: string;
  line: string;
  soft: string;
  tableHead: string;
  text: string;
  muted: string;
  totalBg: string;
  /** Font tiêu đề */
  headingFont: string;
  pageBg: string;
  /** Đầu phiếu có logo + phối cảnh; không có thì hiện tên dự án dạng chữ */
  brand?: {
    logo: string;
    banner: string;
    /** Kích thước ảnh trên phiếu (mặc định 440 × 200); phần logo chiếm bề ngang còn lại */
    bannerWidth?: number;
    bannerHeight?: number;
    headerBg: string;
    rule: string;
    stripes?: boolean;
  };
}

const BODY_FONT = '"Be Vietnam Pro", system-ui, sans-serif';

// Theo logo và key visual "Biểu tượng tầm cao Tây Sài Gòn": vàng đồng, cam đỏ
const WIN_CITY: ProjectTheme = {
  primary: '#9A6A1C',
  accent: '#B8321A',
  giftText: '#B8321A',
  sheetBg: '#FFF6EB',
  line: '#F1DCBF',
  soft: '#FFFAF3',
  tableHead: '#FBE8CE',
  text: '#2B1D10',
  muted: '#86694A',
  totalBg: 'linear-gradient(100deg, #D63C1B 0%, #EE6A1F 100%)',
  headingFont: BODY_FONT,
  pageBg: '#FBF1E5',
  brand: {
    logo: 'assets/brand/wincity-logo.png',
    banner: 'assets/brand/wincity-banner-1126.jpg',
    headerBg: 'linear-gradient(135deg, #E2431D 0%, #F6861F 100%)',
    rule: '#D9A441',
    stripes: true,
  },
};

// Theo Brand Guideline The Collection 688: tông đồng trên nền nâu đậm, tiêu đề serif
const COLLECTION_688: ProjectTheme = {
  primary: '#864331',
  accent: '#753C35',
  giftText: '#A4553A',
  sheetBg: '#F8F0EB',
  line: '#EBD6CA',
  soft: '#FCF7F4',
  tableHead: '#F3E0D5',
  text: '#2B1A15',
  muted: '#86665A',
  totalBg: 'linear-gradient(100deg, #3F1D14 0%, #86433A 100%)',
  headingFont: '"Noto Serif", Georgia, serif',
  pageBg: '#F4EAE4',
  brand: {
    logo: 'assets/brand/collection688-logo.png',
    banner: 'assets/brand/collection688-tower.jpg',
    bannerWidth: 340,
    bannerHeight: 300,
    headerBg: 'linear-gradient(135deg, #2A130D 0%, #5C2C20 100%)',
    rule: '#E09C7C',
  },
};

const BRANDS: Record<string, ProjectTheme> = {
  'proj-win-city': WIN_CITY,
  'proj-collection-688': COLLECTION_688,
};

export function getProjectTheme(project: ProjectConfig): ProjectTheme {
  const brand = BRANDS[project.id];
  if (brand) return brand;
  // Dự án tự tạo: giữ kiểu cũ theo 2 màu người dùng chọn
  const primary = project.themePrimary || '#946B37';
  const accent = project.themeAccent || '#25704A';
  return {
    primary,
    accent,
    giftText: accent,
    sheetBg: '#F5EFE4',
    line: '#E5DCCD',
    soft: '#FAF6EE',
    tableHead: '#EFE7D8',
    text: '#1F1D1A',
    muted: '#786F63',
    totalBg: primary,
    headingFont: BODY_FONT,
    pageBg: '#F5F5F4',
  };
}

/** Các sắc độ của màu thương hiệu cho class Tailwind `brand-*` trên giao diện app */
export function brandVars(hex: string): Record<string, string> {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0);
  const mix = (to: number, amount: number) =>
    rgb.map((c) => Math.round(c + (to - c) * amount)).join(' ');
  return {
    '--brand-50': mix(255, 0.93),
    '--brand-100': mix(255, 0.85),
    '--brand-200': mix(255, 0.68),
    '--brand-600': mix(255, 0.1),
    '--brand-700': mix(0, 0),
    '--brand-900': mix(0, 0.35),
  };
}
