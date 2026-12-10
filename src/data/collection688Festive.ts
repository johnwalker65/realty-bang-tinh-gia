import { PaymentInstallmentTemplate, PaymentMethod } from '../types';

/**
 * Chương trình "Đột phá chính sách sở hữu" mùa Lễ hội The Gift 688 (12/12/2026 – 16/01/2027, 68 suất):
 * 50 triệu đăng ký + 118 triệu đợt 1 = 168 triệu; khi ký HĐGD thanh toán cho đủ 15% hoặc 30%;
 * các đợt còn lại theo phương thức khách chọn. Không áp dụng cho các phương thức thanh toán vượt.
 */
export const FESTIVE_PREFIX = 'tc688-pm-lh-';

const PLANS = [
  // [phương thức gốc, tên ngắn, mức "đủ %" khi ký HĐGD]
  { baseId: 'tc688-pm-std', name: 'Chuẩn', target: 30 },
  { baseId: 'tc688-pm-05m', name: 'Ưu đãi đặc biệt', target: 15 },
  { baseId: 'tc688-pm-ud1', name: 'Ưu đãi 1', target: 30 },
  { baseId: 'tc688-pm-ud2', name: 'Ưu đãi 2', target: 30 },
  { baseId: 'tc688-pm-bank', name: 'Hỗ trợ tài chính', target: 15 },
];

function build(base: PaymentMethod, name: string, target: number): PaymentMethod {
  const deposit = base.installments.find((i) => i.kind === 'deposit')!;
  const rest = base.installments.filter((i) => i.kind !== 'deposit');

  // Bỏ các đợt đầu đã gộp vào mức "đủ %" của phương thức gốc
  let covered = 0;
  let start = 0;
  while (covered < target && start < rest.length) covered += rest[start++].percent;
  if (covered !== target) throw new Error(`Phương thức ${base.id} không có mốc đủ ${target}%`);

  // Đánh lại số đợt: 1 = 118 triệu, 2 = đủ %, các đợt sau nối tiếp
  const shift = start - 2;
  const renumber = (label: string) => label.replace(/\d+/g, (n) => String(Number(n) - shift));
  const id = FESTIVE_PREFIX + base.id.replace('tc688-pm-', '');

  const installments: PaymentInstallmentTemplate[] = [
    { ...deposit, id: `${id}-dep` },
    {
      id: `${id}-1`,
      label: '1',
      description:
        'Trong vòng 07 ngày kể từ ngày Đăng ký nhu cầu – Ký VBTT (chương trình 168 triệu, 68 suất, 12/12/2026 – 16/01/2027)',
      percent: 0,
      kind: 'standard',
      fixedAmount: 118_000_000,
    },
    {
      id: `${id}-2`,
      label: '2',
      description: `Trong vòng 07 ngày kể từ TB ký HĐGD (dự kiến Quý 2/2027) – thanh toán cho đủ ${target}%`,
      percent: target,
      kind: 'standard',
      isTopUp: true,
    },
    ...rest.slice(start).map((i) => ({ ...i, id: `${id}-${i.id}`, label: renumber(i.label) })),
  ];

  return {
    ...base,
    id,
    name: `Lễ Hội 168 triệu – ${name}${base.discountPercent ? ` (CK ${String(base.discountPercent).replace('.', ',')}%)` : ''}`,
    shortTitle: `LỄ HỘI 168 TRIỆU – PTTT ${name.toUpperCase()}`,
    deductDepositFromFirstStandard: false,
    installments,
  };
}

export function buildFestiveMethods(methods: PaymentMethod[]): PaymentMethod[] {
  return PLANS.map((plan) => {
    const base = methods.find((m) => m.id === plan.baseId);
    if (!base) throw new Error(`Thiếu phương thức ${plan.baseId}`);
    return build(base, plan.name, plan.target);
  });
}
