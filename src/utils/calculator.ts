import {
  ApartmentUnit,
  CalculatedInstallment,
  DiscountItem,
  PaymentMethod,
  PricingResult,
  ProjectConfig,
} from '../types';

export function formatVND(value: number): string {
  return Math.round(value).toLocaleString('vi-VN');
}

export function formatNumberVN(value: number, maxFractionDigits = 2): string {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  });
}

export function formatPercentVN(value: number, fractionDigits = 2): string {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/**
 * Xác định giá trị ưu đãi thực tế theo loại căn (nếu ưu đãi có bảng mức theo loại căn).
 */
export function resolveDiscountValue(discount: DiscountItem, unitType: string): number {
  if (discount.type !== 'fixed' || !discount.unitTierValues) {
    return discount.value;
  }
  const t = unitType.toLowerCase();
  if (t.includes('3pn') || t.includes('dual')) {
    return discount.unitTierValues.big3pn;
  }
  if (t.includes('2pn') || t.includes('1pn+') || t.includes('1pn +')) {
    return discount.unitTierValues.mid1pnPlus2pn;
  }
  return discount.unitTierValues.studio1pn;
}

export function resolveDiscountDisplayName(discount: DiscountItem, unitType: string): string {
  if (discount.type !== 'fixed' || !discount.unitTierValues) {
    return discount.name;
  }
  const val = resolveDiscountValue(discount, unitType);
  const millions = Math.round(val / 1_000_000);
  // Nếu tên gốc có dạng "... 50 tr", thay thế số triệu tương ứng
  if (/\d+\s*tr\b/i.test(discount.name)) {
    return discount.name.replace(/\d+\s*tr\b/i, `${millions} tr`);
  }
  return `${discount.name} ${millions} tr`;
}

/**
 * Tính toán giá bán, ưu đãi, VAT (có trừ tiền sử dụng đất theo m²), KPBT và tiến độ thanh toán.
 * Công thức khớp chính xác 100% với phiếu mẫu The Win City & TBCSN4.01-26:
 * - Ưu đãi trừ lần lượt theo mục XVI trên giá CĐT trước VAT.
 * - Chiết khấu theo PTTT (nếu có) được trừ sau các ưu đãi trên.
 * - VAT = round((Giá trị HĐMB trước VAT - Giá đất được trừ/m² × DT tim tường) × VAT%)
 * - KPBT = round(Giá trị HĐMB trước VAT × KPBT%)
 * - Tổng thanh toán = Giá trị HĐMB trước VAT + VAT + KPBT
 */
export function calculatePricing(
  project: ProjectConfig,
  unit: ApartmentUnit,
  paymentMethod: PaymentMethod,
  activeDiscounts: DiscountItem[]
): PricingResult {
  const listPriceBeforeVat = Math.max(0, Math.round(unit.listPriceBeforeVat || 0));

  let runningPrice = listPriceBeforeVat;
  const appliedDiscounts: Array<{ id: string; name: string; amount: number }> = [];
  const vatFactor = 1 + (project.vatRate || 0) / 100;

  for (const d of activeDiscounts) {
    if (!d.enabled) continue;
    const effectiveVal = resolveDiscountValue(d, unit.unitType);
    const rawAmount =
      d.type === 'percent'
        ? (runningPrice * effectiveVal) / 100
        : d.includesVat
          ? effectiveVal / vatFactor
          : effectiveVal;
    const amount = Math.max(0, Math.min(rawAmount, runningPrice));
    runningPrice -= amount;
    appliedDiscounts.push({
      id: d.id,
      name: resolveDiscountDisplayName(d, unit.unitType),
      amount: Math.round(amount),
    });
  }

  // Chiết khấu theo Phương thức thanh toán (mục XVI.4)
  if (paymentMethod.discountPercent && paymentMethod.discountPercent > 0) {
    const pmDiscAmt = (runningPrice * paymentMethod.discountPercent) / 100;
    const amount = Math.max(0, Math.min(pmDiscAmt, runningPrice));
    runningPrice -= amount;
    appliedDiscounts.push({
      id: `pm-disc-${paymentMethod.id}`,
      name:
        paymentMethod.discountLabel ||
        `Chiết khấu PTTT ${formatNumberVN(paymentMethod.discountPercent, 2)}%`,
      amount: Math.round(amount),
    });
  }

  const contractPriceBeforeVat = Math.round(runningPrice);
  const totalDiscountAmount = listPriceBeforeVat - contractPriceBeforeVat;
  const totalDiscountPercent =
    listPriceBeforeVat > 0 ? (totalDiscountAmount / listPriceBeforeVat) * 100 : 0;

  const landDeductionTotal = Math.round(
    (project.landDeductionPerSqm || 0) * Math.max(0, unit.builtArea || 0)
  );
  const vatBase = Math.max(0, contractPriceBeforeVat - landDeductionTotal);
  const vatAmount = Math.round((vatBase * (project.vatRate || 0)) / 100);

  const maintenanceFeeAmount = Math.round(
    (contractPriceBeforeVat * (project.maintenanceFeeRate || 0)) / 100
  );

  const contractPriceWithVat = contractPriceBeforeVat + vatAmount;
  const grandTotal = contractPriceWithVat + maintenanceFeeAmount;

  // Tìm tổng % của đợt GCN (certificate) để nếu cần gom VAT sang đợt bàn giao
  const certPercent = paymentMethod.installments
    .filter((i) => i.kind === 'certificate')
    .reduce((acc, item) => acc + item.percent, 0);

  // Tìm tiền đặt cọc
  const depositTotal = paymentMethod.installments
    .filter((i) => i.kind === 'deposit')
    .reduce((acc, item) => acc + Math.round(item.fixedAmount || 0), 0);

  const hasCertificate = paymentMethod.installments.some((i) => i.kind === 'certificate');
  let depositDeducted = false;
  let allocatedContractWithVat = 0;

  // Tính lần lượt các đợt (trừ đợt certificate tính sau cùng để đảm bảo tổng khớp từng đồng)
  const tempResults: Array<CalculatedInstallment | null> = paymentMethod.installments.map(
    (item) => {
      if (item.kind === 'deposit') {
        const amt = Math.round(item.fixedAmount || 0);
        allocatedContractWithVat += amt;
        return {
          id: item.id,
          label: item.label,
          description: item.description,
          percentDisplay: '—',
          amount: amt,
          kind: item.kind,
        };
      }

      if (item.kind === 'maintenance') {
        return {
          id: item.id,
          label: item.label,
          description: item.description,
          percentDisplay: `${formatNumberVN(item.percent, 2)}%`,
          amount: maintenanceFeeAmount,
          kind: item.kind,
        };
      }

      if (item.kind === 'certificate') {
        return null; // Tính ở bước sau
      }

      if (item.kind === 'handover') {
        let amt: number;
        if (paymentMethod.collectCertificateVatAtHandover && hasCertificate) {
          amt = Math.round(
            (contractPriceBeforeVat * item.percent) / 100 +
              (vatAmount * (item.percent + certPercent)) / 100
          );
        } else {
          amt = Math.round((contractPriceWithVat * item.percent) / 100);
        }
        allocatedContractWithVat += amt;
        return {
          id: item.id,
          label: item.label,
          description: item.description,
          percentDisplay: `${formatNumberVN(item.percent, 2)}%`,
          amount: amt,
          kind: item.kind,
        };
      }

      // Đợt thu số tiền cố định, hoặc thu cho đủ % cộng dồn
      if (item.kind === 'standard' && (item.fixedAmount !== undefined || item.isTopUp)) {
        const amt = item.isTopUp
          ? Math.max(
              0,
              Math.round((contractPriceWithVat * item.percent) / 100) - allocatedContractWithVat
            )
          : Math.round(item.fixedAmount || 0);
        allocatedContractWithVat += amt;
        return {
          id: item.id,
          label: item.label,
          description: item.description,
          percentDisplay: item.isTopUp ? `Đủ ${formatNumberVN(item.percent, 2)}%` : '—',
          amount: amt,
          kind: item.kind,
        };
      }

      // kind === 'standard'
      let amt = Math.round((contractPriceWithVat * item.percent) / 100);
      if (paymentMethod.deductDepositFromFirstStandard && !depositDeducted && depositTotal > 0) {
        amt = Math.max(0, amt - depositTotal);
        depositDeducted = true;
      }
      allocatedContractWithVat += amt;
      return {
        id: item.id,
        label: item.label,
        description: item.description,
        percentDisplay: `${formatNumberVN(item.percent, 2)}%`,
        amount: amt,
        kind: item.kind,
      };
    }
  );

  // Điền đợt certificate (số dư còn lại của contractPriceWithVat để tổng đúng tuyệt đối)
  const installments: CalculatedInstallment[] = tempResults.map((res, idx) => {
    if (res !== null) return res;
    const item = paymentMethod.installments[idx];
    const remaining = Math.max(0, contractPriceWithVat - allocatedContractWithVat);
    allocatedContractWithVat += remaining;
    return {
      id: item.id,
      label: item.label,
      description: item.description,
      percentDisplay: `${formatNumberVN(item.percent, 2)}%`,
      amount: remaining,
      kind: item.kind,
    };
  });

  return {
    listPriceBeforeVat,
    appliedDiscounts,
    totalDiscountAmount,
    totalDiscountPercent,
    contractPriceBeforeVat,
    landDeductionTotal,
    vatAmount,
    maintenanceFeeAmount,
    contractPriceWithVat,
    grandTotal,
    installments,
  };
}
