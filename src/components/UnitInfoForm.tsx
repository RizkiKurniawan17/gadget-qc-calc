"use client";

import type { ChangeEvent } from "react";
import { REGION_TYPES } from "@/data/qcPresets";
import { sanitizeAmount } from "@/lib/calculator";

export interface UnitFormValues {
  modelName: string;
  regionType: string;
  askingPrice: number;
  marketPrice: number;
  targetProfit: number;
  notes: string;
}

interface UnitInfoFormProps {
  values: UnitFormValues;
  onChange: (next: Partial<UnitFormValues>) => void;
}

const numberFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

function formatNumericInput(value: number): string {
  const safe = sanitizeAmount(value);
  return safe === 0 ? "" : numberFormatter.format(safe);
}

function parseNumericInput(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, "");
  if (digitsOnly.length === 0) {
    return 0;
  }
  const parsed = Number.parseInt(digitsOnly, 10);
  return sanitizeAmount(parsed);
}

interface CurrencyFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  placeholder: string;
  onValueChange: (nextValue: number) => void;
}

function CurrencyField({
  id,
  label,
  hint,
  value,
  placeholder,
  onValueChange,
}: CurrencyFieldProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onValueChange(parseNumericInput(event.target.value));
  };

  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-slate-800">
          {label}
        </label>
        {hint ? (
          <span id={hintId} className="text-[11px] font-medium text-slate-600">
            {hint}
          </span>
        ) : null}
      </div>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 text-sm font-semibold text-slate-600"
        >
          Rp
        </span>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={13}
          aria-describedby={hintId}
          value={formatNumericInput(value)}
          onChange={handleChange}
          placeholder={placeholder}
          className="min-h-11 w-full rounded-2xl border border-white/85 bg-white/75 py-2.5 pr-3.5 pl-10 text-sm font-semibold text-slate-900 tabular-nums shadow-inner transition placeholder:font-normal placeholder:text-slate-500 focus:border-[#0b2275] focus:bg-white/95"
        />
      </div>
    </div>
  );
}

export function UnitInfoForm({ values, onChange }: UnitInfoFormProps) {
  return (
    <section
      aria-labelledby="unit-info-heading"
      className="liquid-glass rounded-3xl p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="unit-info-heading"
          className="text-sm font-bold tracking-tight text-slate-900"
        >
          1. Info Unit &amp; Target Harga
        </h2>
        <span className="text-[11px] font-medium text-slate-600">
          Wajib diisi
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="unit-model-name"
            className="text-xs font-semibold text-slate-800"
          >
            Nama / Model HP
          </label>
          <input
            id="unit-model-name"
            name="modelName"
            type="text"
            autoComplete="off"
            maxLength={120}
            value={values.modelName}
            onChange={(event) => onChange({ modelName: event.target.value })}
            placeholder="Contoh: iPhone 11 Pro 256GB"
            className="min-h-11 w-full rounded-2xl border border-white/85 bg-white/75 px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-inner transition placeholder:text-slate-500 focus:border-[#0b2275] focus:bg-white/95"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span
            id="region-type-label"
            className="text-xs font-semibold text-slate-800"
          >
            Region / Tipe
          </span>
          <div
            role="radiogroup"
            aria-labelledby="region-type-label"
            className="flex flex-wrap gap-2"
          >
            {REGION_TYPES.map((region) => {
              const isSelected = values.regionType === region;
              return (
                <button
                  key={region}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onChange({ regionType: region })}
                  className={
                    isSelected
                      ? "min-h-10 rounded-full border border-[#0b2275] bg-[#0b2275] px-4 py-2 text-xs font-semibold text-white shadow-sm transition active:scale-95"
                      : "liquid-pill min-h-10 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-white/90"
                  }
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CurrencyField
            id="asking-price"
            label="Harga Penawaran Penjual"
            hint="Asking price"
            value={values.askingPrice}
            placeholder="5.500.000"
            onValueChange={(askingPrice) => onChange({ askingPrice })}
          />
          <CurrencyField
            id="market-price"
            label="Estimasi Harga Pasar Normal"
            hint="Harga jual kembali"
            value={values.marketPrice}
            placeholder="6.000.000"
            onValueChange={(marketPrice) => onChange({ marketPrice })}
          />
        </div>

        <CurrencyField
          id="target-profit"
          label="Target Profit Minimal"
          hint="Default Rp 300.000"
          value={values.targetProfit}
          placeholder="300.000"
          onValueChange={(targetProfit) => onChange({ targetProfit })}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="unit-notes"
            className="text-xs font-semibold text-slate-800"
          >
            Catatan Tambahan{" "}
            <span className="font-normal text-slate-600">(opsional)</span>
          </label>
          <textarea
            id="unit-notes"
            name="notes"
            rows={2}
            maxLength={500}
            value={values.notes}
            onChange={(event) => onChange({ notes: event.target.value })}
            placeholder="Contoh: Ex pemakaian pribadi, garansi habis, charger ori"
            className="w-full resize-none rounded-2xl border border-white/85 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 shadow-inner transition placeholder:text-slate-500 focus:border-[#0b2275] focus:bg-white/95"
          />
        </div>
      </div>
    </section>
  );
}
