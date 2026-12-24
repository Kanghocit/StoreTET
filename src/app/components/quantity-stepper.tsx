"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function QuantityStepper({
  value,
  min = 1,
  onChange,
  className,
}: {
  value: number;
  min?: number;
  onChange: (qty: number) => void;
  className?: string;
}) {
  const clamped = Math.max(min, Math.floor(Number(value) || min));
  return (
    <div
      className={`flex h-11 items-stretch overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm md:h-9 ${className ?? ""}`}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-full w-10 shrink-0 cursor-pointer rounded-none rounded-l-2xl p-0"
        onClick={() => onChange(Math.max(min, clamped - 1))}
        disabled={clamped <= min}
        aria-label="Giảm số lượng"
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>
      <Input
        type="number"
        inputMode="numeric"
        min={min}
        value={clamped}
        onChange={(e) => {
          const next = parseInt(e.target.value, 10);
          if (!Number.isNaN(next)) onChange(Math.max(min, next));
        }}
        className="h-full w-10 shrink rounded-none border-0 px-0 py-0 text-center text-sm focus-visible:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-full w-10 shrink-0 cursor-pointer rounded-none rounded-r-2xl p-0"
        onClick={() => onChange(clamped + 1)}
        aria-label="Tăng số lượng"
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
