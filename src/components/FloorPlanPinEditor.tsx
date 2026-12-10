import React, { useRef, useState } from 'react';
import { FloorPin } from '../types';
import { Crosshair, Trash2 } from 'lucide-react';

interface FloorPlanPinEditorProps {
  imageDataUrl: string;
  unitCode: string;
  pin?: FloorPin;
  onChange: (pin: FloorPin | undefined) => void;
}

export const FloorPlanPinEditor: React.FC<FloorPlanPinEditorProps> = ({
  imageDataUrl,
  unitCode,
  pin,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [draftPin, setDraftPin] = useState<FloorPin | null>(null);

  const getRelativePercent = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pos = getRelativePercent(e);
    setDragStart(pos);
    setDraftPin({ x: pos.x, y: pos.y, width: 5, height: 12 });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    const pos = getRelativePercent(e);
    const x = Math.min(dragStart.x, pos.x);
    const y = Math.min(dragStart.y, pos.y);
    const width = Math.abs(pos.x - dragStart.x);
    const height = Math.abs(pos.y - dragStart.y);
    setDraftPin({
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      width: Number(Math.max(width, 1.8).toFixed(2)),
      height: Number(Math.max(height, 5).toFixed(2)),
    });
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    const pos = getRelativePercent(e);
    const dx = Math.abs(pos.x - dragStart.x);
    const dy = Math.abs(pos.y - dragStart.y);

    if (dx < 1.2 && dy < 1.2) {
      // Single click: đặt khung mặc định quanh điểm click
      const defaultW = pin?.width || 3.6;
      const defaultH = pin?.height || 13;
      onChange({
        x: Number(Math.max(0, Math.min(100 - defaultW, pos.x - defaultW / 2)).toFixed(2)),
        y: Number(Math.max(0, Math.min(100 - defaultH, pos.y - defaultH / 2)).toFixed(2)),
        width: defaultW,
        height: defaultH,
      });
    } else if (draftPin) {
      onChange(draftPin);
    }

    setDragStart(null);
    setDraftPin(null);
  };

  const activePin = draftPin || pin;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
        <span className="flex items-center gap-1.5 font-medium">
          <Crosshair className="h-3.5 w-3.5 text-red-600" />
          Click hoặc kéo vẽ ô vuông trên mặt bằng để đánh dấu căn <strong>{unitCode}</strong>
        </span>
        {pin && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3 w-3" /> Xóa ghim
          </button>
        )}
      </div>

      <div className="flex justify-center overflow-hidden rounded-lg border-2 border-dashed border-stone-300 bg-stone-50">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            if (dragStart && draftPin) {
              onChange(draftPin);
            }
            setDragStart(null);
            setDraftPin(null);
          }}
          className="relative inline-block max-w-full cursor-crosshair select-none"
        >
          <img
            src={imageDataUrl}
            alt="Mặt bằng tầng"
            draggable={false}
            className="block h-auto max-h-[260px] w-auto max-w-full pointer-events-none"
          />
          {activePin && (
            <div
              className="pointer-events-none absolute flex items-center justify-center rounded-[2px] border-[1.5px] border-white shadow-[0_0_0_1.5px_#B8141F,0_2px_6px_rgba(0,0,0,0.28)]"
              style={{
                left: `${activePin.x}%`,
                top: `${activePin.y}%`,
                width: `${activePin.width}%`,
                height: `${activePin.height}%`,
                backgroundColor: 'rgba(217, 30, 42, 0.84)',
              }}
            >
              <span className="z-10 whitespace-nowrap rounded bg-[#B8141F] px-1.5 py-[1px] text-[9.5px] font-bold text-white shadow">
                {unitCode || 'MÃ CĂN'}
              </span>
            </div>
          )}
        </div>
      </div>

      {pin && (
        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="flex items-center justify-between gap-2 rounded bg-stone-50 px-2.5 py-1.5 border border-stone-200">
            <span className="text-stone-600">Rộng ({pin.width}%)</span>
            <input
              type="range"
              min={1.5}
              max={25}
              step={0.2}
              value={pin.width}
              onChange={(e) => onChange({ ...pin, width: Number(e.target.value) })}
              className="w-24 accent-red-600"
            />
          </label>
          <label className="flex items-center justify-between gap-2 rounded bg-stone-50 px-2.5 py-1.5 border border-stone-200">
            <span className="text-stone-600">Cao ({pin.height}%)</span>
            <input
              type="range"
              min={4}
              max={35}
              step={0.5}
              value={pin.height}
              onChange={(e) => onChange({ ...pin, height: Number(e.target.value) })}
              className="w-24 accent-red-600"
            />
          </label>
        </div>
      )}
    </div>
  );
};
