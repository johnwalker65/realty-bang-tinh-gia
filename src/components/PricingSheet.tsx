import React from 'react';
import {
  ApartmentUnit,
  ConsultantProfile,
  FloorPlanTemplate,
  GiftItem,
  LayoutTemplate,
  PaymentMethod,
  PricingResult,
  ProjectConfig,
} from '../types';
import { formatNumberVN, formatPercentVN, formatVND } from '../utils/calculator';

interface PricingSheetProps {
  sheetRef?: React.RefObject<HTMLDivElement>;
  project: ProjectConfig;
  unit: ApartmentUnit;
  paymentMethod: PaymentMethod;
  pricing: PricingResult;
  consultant: ConsultantProfile;
  quoteDate: string;
  gifts: GiftItem[];
  layout?: LayoutTemplate;
  floorPlan?: FloorPlanTemplate;
}

export const PricingSheet: React.FC<PricingSheetProps> = ({
  sheetRef,
  project,
  unit,
  paymentMethod,
  pricing,
  consultant,
  quoteDate,
  gifts,
  layout,
  floorPlan,
}) => {
  const consultantLine =
    consultant.name || consultant.phone
      ? `Tư vấn: ${consultant.name}${consultant.name && consultant.phone ? ' – ' : ''}${consultant.phone}`
      : '';

  const primary = project.themePrimary || '#946B37';
  const accent = project.themeAccent || '#25704A';
  const enabledGifts = gifts.filter((g) => g.enabled && g.text.trim());
  const contractInstallments = pricing.installments.filter(
    (row) => row.kind !== 'maintenance'
  );
  const maintenanceRow = pricing.installments.find(
    (row) => row.kind === 'maintenance'
  );

  const floorPlanTitle = floorPlan
    ? `VỊ TRÍ CĂN ${unit.code} – ${floorPlan.name}`
    : `VỊ TRÍ CĂN ${unit.code}`;

  return (
    <div
      ref={sheetRef}
      id="pricing-sheet-canvas"
      className="relative w-[780px] overflow-hidden text-[#1F1D1A] select-none shadow-xl"
      style={{
        backgroundColor: '#F5EFE4',
        padding: '24px 26px 22px',
        fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
      }}
    >
      {/* Subtle diagonal watermark overlay */}
      {consultant.showWatermark && consultantLine && (
        <div
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          aria-hidden="true"
        >
          <div className="grid h-[140%] w-[140%] -translate-x-[15%] -translate-y-[10%] grid-cols-2 gap-y-28 -rotate-[24deg]">
            {Array.from({ length: 14 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-center whitespace-nowrap text-[17px] font-semibold tracking-wide"
                style={{ color: 'rgba(110, 92, 68, 0.065)' }}
              >
                {consultantLine}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-col gap-3.5">
        {/* HEADER */}
        <div className="flex items-end justify-between gap-4 pb-0.5">
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1
                className="text-[24px] font-extrabold leading-none tracking-tight uppercase"
                style={{ color: primary }}
              >
                {project.name}
              </h1>
              {project.subdivision && (
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: primary, opacity: 0.85 }}
                >
                  {project.subdivision}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[12.5px] font-medium text-[#6C6255]">
              Bảng tính giá &amp; tiến độ thanh toán
              {quoteDate ? ` · ${quoteDate}` : ''}
            </p>
          </div>
          {consultantLine && (
            <div
              className="text-right text-[12.5px] font-bold whitespace-nowrap"
              style={{ color: primary }}
            >
              {consultantLine}
            </div>
          )}
        </div>

        {/* CARD 1: UNIT INFO + LAYOUT */}
        <div className="rounded-[12px] border border-[#E5DCCD] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="grid grid-cols-[1.15fr_1fr] gap-5 items-center">
            {/* Left specs */}
            <div>
              <h2
                className="mb-3 text-[23px] font-extrabold leading-tight"
                style={{ color: primary }}
              >
                Căn {unit.code}
              </h2>
              <div className="grid grid-cols-[118px_1fr] gap-y-[7px] text-[13px] leading-snug">
                <span className="text-[#786F63]">Tòa / Block</span>
                <span className="font-bold text-[#1F1D1A]">
                  {[unit.building, unit.block].filter(Boolean).join(' · ')}
                </span>

                <span className="text-[#786F63]">Tầng / Căn</span>
                <span className="font-bold text-[#1F1D1A]">
                  {[unit.floor, unit.unitNumber].filter(Boolean).join(' · ')}
                </span>

                <span className="text-[#786F63]">Loại căn</span>
                <span className="font-bold text-[#1F1D1A]">{unit.unitType}</span>

                <span className="text-[#786F63]">Hướng / View</span>
                <span className="font-bold text-[#1F1D1A]">
                  {[unit.direction, unit.view].filter(Boolean).join(' · ')}
                </span>

                <span className="text-[#786F63]">DT tim tường</span>
                <span className="font-bold text-[#1F1D1A]">
                  {formatNumberVN(unit.builtArea, 2)} m²
                </span>

                <span className="text-[#786F63]">DT thông thủy</span>
                <span className="font-bold text-[#1F1D1A]">
                  {formatNumberVN(unit.usableArea, 2)} m²
                </span>

                <span className="text-[#786F63]">Phương thức</span>
                <span className="font-bold text-[#1F1D1A]">{paymentMethod.name}</span>
              </div>
            </div>

            {/* Right layout image */}
            <div className="flex flex-col">
              <div className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#786F63]">
                {layout?.name || 'LAYOUT CĂN HỘ'}
              </div>
              <div className="flex h-[215px] w-full items-center justify-center overflow-hidden rounded-lg border border-[#F0EAE0] bg-[#FAF8F4] p-1.5">
                {layout?.imageDataUrl ? (
                  <img
                    src={layout.imageDataUrl}
                    alt={layout.name}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-[#9C9285]">Chưa chọn ảnh layout</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2: FLOOR PLAN POSITION */}
        {floorPlan && (
          <div className="rounded-[12px] border border-[#E5DCCD] bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-[#786F63]">
              {floorPlanTitle}
            </div>
            <div className="flex justify-center rounded-md bg-[#F8F6F1]">
              <div className="relative inline-block max-w-full">
                <img
                  src={floorPlan.imageDataUrl}
                  alt={floorPlan.name}
                  className="block h-auto max-h-[225px] w-auto max-w-full"
                />
                {/* Highlighted Unit Pin */}
                {unit.pin && (
                  <div
                    className="absolute flex items-center justify-center rounded-[2px] border-[1.5px] border-white shadow-[0_0_0_1.5px_#B8141F,0_2px_6px_rgba(0,0,0,0.28)]"
                    style={{
                      left: `${unit.pin.x}%`,
                      top: `${unit.pin.y}%`,
                      width: `${Math.max(unit.pin.width, 1.5)}%`,
                      height: `${Math.max(unit.pin.height, 4)}%`,
                      backgroundColor: 'rgba(217, 30, 42, 0.84)',
                    }}
                  >
                    <span
                      className="z-10 whitespace-nowrap rounded-[3px] px-1.5 py-[1px] text-[9px] font-extrabold leading-tight text-white shadow-md"
                      style={{ backgroundColor: '#B8141F' }}
                    >
                      {unit.code}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3 KPI PRICE CARDS */}
        <div className="grid grid-cols-3 gap-3">
          {/* Card 1: List price */}
          <div className="flex flex-col justify-center rounded-[10px] border border-[#E5DCCD] bg-white px-4 py-3.5">
            <div className="text-[12px] font-medium text-[#786F63]">Giá CĐT (trước VAT)</div>
            <div className="mt-1.5 text-[22px] font-extrabold tracking-tight text-[#1F1D1A]">
              {formatVND(pricing.listPriceBeforeVat)}
            </div>
          </div>

          {/* Card 2: Discounts */}
          <div
            className="flex flex-col justify-between rounded-[10px] px-4 py-3 text-white shadow-sm"
            style={{ backgroundColor: accent }}
          >
            <div>
              <div className="text-[12.5px] font-extrabold uppercase tracking-wide">
                ƯU ĐÃI {formatPercentVN(pricing.totalDiscountPercent, 2)}%
              </div>
              {pricing.appliedDiscounts.length > 0 ? (
                <ul className="mt-1 space-y-0.5 text-[10.5px] leading-snug text-white/95">
                  {pricing.appliedDiscounts.map((d) => (
                    <li key={d.id} className="truncate">
                      • {d.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-1 text-[10.5px] text-white/80">Chưa áp dụng ưu đãi</div>
              )}
            </div>
            <div className="mt-2 text-[20px] font-extrabold tracking-tight">
              {pricing.totalDiscountAmount > 0
                ? `−${formatVND(pricing.totalDiscountAmount)} đ`
                : '0 đ'}
            </div>
          </div>

          {/* Card 3: Contract price before VAT */}
          <div
            className="flex flex-col justify-center rounded-[10px] bg-white px-4 py-3.5"
            style={{ border: `1.5px solid ${primary}` }}
          >
            <div className="text-[12px] font-medium text-[#786F63]">
              Giá trị HĐMB (trước VAT)
            </div>
            <div
              className="mt-1.5 text-[22px] font-extrabold tracking-tight"
              style={{ color: primary }}
            >
              {formatVND(pricing.contractPriceBeforeVat)}
            </div>
          </div>
        </div>

        {/* VAT LINE */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 px-1 text-[13px] text-[#3F3A34]">
          <div>
            + VAT {formatNumberVN(project.vatRate, 2)}%:{' '}
            <strong className="font-extrabold text-[#1F1D1A]">
              {formatVND(pricing.vatAmount)} đ
            </strong>
          </div>
          <div className="text-[12px] text-[#786F63]">
            (Kinh phí bảo trì {formatNumberVN(project.maintenanceFeeRate, 2)}% tách riêng bên dưới)
          </div>
        </div>

        {/* GRAND TOTAL BANNER (CONTRACT + VAT, EXCL. KPBT) */}
        <div
          className="rounded-[10px] px-5 py-3.5 text-white shadow-sm"
          style={{ backgroundColor: primary }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[16px] font-extrabold uppercase tracking-wide">
                TỔNG THANH TOÁN (GỒM VAT)
              </div>
              <div className="mt-0.5 text-[11px] text-white/90">
                Đã trừ ưu đãi {formatVND(pricing.totalDiscountAmount)} đ · Đã gồm VAT, chưa gồm
                kinh phí bảo trì
              </div>
            </div>
            <div className="text-[25px] font-extrabold tracking-tight whitespace-nowrap">
              {formatVND(pricing.contractPriceWithVat)} đ
            </div>
          </div>
          {consultantLine && (
            <div className="mt-2.5 border-t border-white/25 pt-2 text-[12px] font-semibold text-white/95">
              {consultantLine}
            </div>
          )}
        </div>

        {/* SEPARATE MAINTENANCE FEE BLOCK */}
        <div
          className="flex items-center justify-between gap-4 rounded-[10px] border bg-white px-5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          style={{ borderColor: `${primary}55` }}
        >
          <div>
            <div
              className="text-[13px] font-extrabold uppercase tracking-wide"
              style={{ color: primary }}
            >
              KINH PHÍ BẢO TRÌ ({formatNumberVN(project.maintenanceFeeRate, 2)}% TRƯỚC VAT)
            </div>
            <div className="mt-0.5 text-[11px] text-[#786F63]">
              Khoản thu riêng khi có thông báo bàn giao bất động sản · Tổng cộng gồm KPBT:{' '}
              <strong className="text-[#3F3A34]">{formatVND(pricing.grandTotal)} đ</strong>
            </div>
          </div>
          <div
            className="text-[20px] font-extrabold tracking-tight whitespace-nowrap"
            style={{ color: primary }}
          >
            {formatVND(pricing.maintenanceFeeAmount)} đ
          </div>
        </div>

        {/* GIFTS & HIGHLIGHTS */}
        {enabledGifts.length > 0 && (
          <div className="space-y-1 px-0.5 pt-0.5">
            {enabledGifts.map((gift) => (
              <div
                key={gift.id}
                className="flex items-start gap-2 text-[12.5px] font-bold leading-snug"
                style={{ color: accent }}
              >
                <span className="shrink-0">{gift.icon}</span>
                <span>{gift.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* PAYMENT SCHEDULE TABLE */}
        <div className="pt-1">
          <h3
            className="mb-2 text-[12.5px] font-extrabold uppercase tracking-wide"
            style={{ color: primary }}
          >
            TIẾN ĐỘ THANH TOÁN – {paymentMethod.shortTitle || paymentMethod.name.toUpperCase()}
          </h3>

          <div className="overflow-hidden rounded-lg border border-[#E5DCCD]/80">
            <table className="w-full border-collapse text-[12px]">
              <thead>
                <tr className="border-b border-[#DDD2C0] bg-[#EFE7D8]/70 text-[#6B6154]">
                  <th className="w-[44px] py-2 pl-3 pr-2 text-left font-semibold">Đợt</th>
                  <th className="py-2 px-2 text-left font-semibold">Thời hạn thanh toán</th>
                  <th className="w-[74px] py-2 px-2 text-right font-semibold">Tỷ lệ</th>
                  <th className="w-[140px] py-2 pl-2 pr-3 text-right font-semibold">Số tiền</th>
                </tr>
              </thead>
              <tbody>
                {contractInstallments.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`border-b border-[#E9E0D2] ${
                      idx % 2 === 1 ? 'bg-[#FAF6EE]/80' : 'bg-[#F5EFE4]/40'
                    }`}
                  >
                    <td className="py-2 pl-3 pr-2 font-medium text-[#3F3A34]">{row.label}</td>
                    <td className="py-2 px-2 text-[#23201C]">{row.description}</td>
                    <td className="py-2 px-2 text-right font-medium text-[#3F3A34]">
                      {row.percentDisplay}
                    </td>
                    <td className="py-2 pl-2 pr-3 text-right font-bold tabular-nums text-[#1F1D1A]">
                      {formatVND(row.amount)}
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-[#DDD2C0] bg-[#EFE7D8]/90 font-extrabold text-[#1F1D1A]">
                  <td className="py-2.5 pl-3 pr-2"></td>
                  <td className="py-2.5 px-2">Tổng cộng (giá trị HĐMB gồm VAT)</td>
                  <td className="py-2.5 px-2 text-right">100%</td>
                  <td className="py-2.5 pl-2 pr-3 text-right tabular-nums">
                    {formatVND(pricing.contractPriceWithVat)}
                  </td>
                </tr>
                {maintenanceRow && (
                  <tr className="bg-white/90 font-bold text-[#3F3A34]">
                    <td className="py-2.5 pl-3 pr-2"></td>
                    <td className="py-2.5 px-2" style={{ color: primary }}>
                      {maintenanceRow.description}
                    </td>
                    <td className="py-2.5 px-2 text-right" style={{ color: primary }}>
                      {maintenanceRow.percentDisplay}
                    </td>
                    <td
                      className="py-2.5 pl-2 pr-3 text-right tabular-nums"
                      style={{ color: primary }}
                    >
                      {formatVND(maintenanceRow.amount)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* LEGAL NOTE */}
        {project.legalNote && (
          <div className="whitespace-pre-line pt-0.5 text-[10.5px] leading-[1.45] text-[#6E6457]">
            {project.legalNote}
          </div>
        )}

        {/* FOOTER CONSULTANT */}
        {consultantLine && (
          <div className="pt-0.5 text-[12.5px] font-bold" style={{ color: primary }}>
            {consultantLine}
          </div>
        )}
      </div>
    </div>
  );
};
