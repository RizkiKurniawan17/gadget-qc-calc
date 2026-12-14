"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { QC_CATEGORIES } from "@/data/qcPresets";
import { sanitizeAmount } from "@/lib/calculator";
import type { QCCategory } from "@/types/qc";

export interface CustomIssuePayload {
  label: string;
  category: QCCategory;
  deductionAmount: number;
}

interface AddCustomIssueFormProps {
  onAdd: (payload: CustomIssuePayload) => void;
}

const numberFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

function parseDigits(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, "");
  if (digitsOnly.length === 0) {
    return 0;
  }
  return sanitizeAmount(Number.parseInt(digitsOnly, 10));
}

export function AddCustomIssueForm({ onAdd }: AddCustomIssueFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<QCCategory>("physical");
  const [deductionAmount, setDeductionAmount] = useState(100_000);

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDeductionAmount(parseDigits(event.target.value));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedLabel = label.trim();
    if (!trimmedLabel) {
      return;
    }

    onAdd({
      label: trimmedLabel,
      category,
      deductionAmount: sanitizeAmount(deductionAmount),
    });

    setLabel("");
    setDeductionAmount(100_000);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="liquid-pill flex min-h-12 w-full items-center justify-center gap-2 py-3 text-sm font-semibold text-[#0b2275] hover:bg-white/90"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Tambah Minus Custom</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="liquid-glass rounded-3xl p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">
          Tambah Minus Custom
        </h3>
        <button
          type="button"
          aria-label="Tutup form minus custom"
          onClick={() => setIsOpen(false)}
          className="liquid-pill flex min-h-11 min-w-11 items-center justify-center text-slate-700"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="custom-issue-label"
            className="text-xs font-semibold text-slate-700"
          >
            Nama Minus / Kerusakan
          </label>
          <input
            id="custom-issue-label"
            type="text"
            required
            autoComplete="off"
            maxLength={120}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Contoh: Tombol volume mendem / SIM tray patah"
            className="w-full rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2 text-sm text-slate-900 shadow-inner outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-300/60"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="custom-issue-category"
              className="text-xs font-semibold text-slate-700"
            >
              Kategori
            </label>
            <select
              id="custom-issue-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as QCCategory)
              }
              className="w-full rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2 text-sm font-medium text-slate-900 shadow-inner outline-none transition focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-300/60"
            >
              {QC_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="custom-issue-amount"
              className="text-xs font-semibold text-slate-700"
            >
              Nominal Potongan
            </label>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-xs font-semibold text-slate-500"
              >
                Rp
              </span>
              <input
                id="custom-issue-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={13}
                value={
                  deductionAmount === 0
                    ? ""
                    : numberFormatter.format(deductionAmount)
                }
                onChange={handleAmountChange}
                placeholder="100.000"
                className="w-full rounded-2xl border border-white/80 bg-white/75 py-2 pr-3 pl-9 text-sm font-semibold text-slate-900 tabular-nums shadow-inner outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-300/60"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-[#0b2275] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#081a5c] active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Simpan Minus Custom</span>
        </button>
      </div>
    </form>
  );
}
