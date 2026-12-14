"use client";

import type { ChangeEvent } from "react";
import { Check, MinusCircle, Trash2 } from "lucide-react";
import { sanitizeAmount } from "@/lib/calculator";
import type { QCCheckItem } from "@/types/qc";

interface QCCheckItemRowProps {
  item: QCCheckItem;
  onToggleIssue: (id: string, isIssue: boolean) => void;
  onChangeDeduction: (id: string, amount: number) => void;
  onRemoveCustom?: (id: string) => void;
}

const numberFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

function formatDigits(value: number): string {
  const safe = sanitizeAmount(value);
  return safe === 0 ? "" : numberFormatter.format(safe);
}

function parseDigits(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, "");
  if (digitsOnly.length === 0) {
    return 0;
  }
  return sanitizeAmount(Number.parseInt(digitsOnly, 10));
}

export function QCCheckItemRow({
  item,
  onToggleIssue,
  onChangeDeduction,
  onRemoveCustom,
}: QCCheckItemRowProps) {
  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChangeDeduction(item.id, parseDigits(event.target.value));
  };

  return (
    <div
      className={
        item.isIssue
          ? "rounded-2xl border border-rose-300/80 bg-rose-50/75 p-3 shadow-xs transition"
          : "rounded-2xl border border-white/75 bg-white/55 p-3 transition"
      }
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm leading-snug font-semibold text-slate-900">
              {item.label}
            </p>
            {item.isCustom ? (
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                Custom
              </span>
            ) : null}
          </div>
          {item.description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              {item.description}
            </p>
          ) : null}
        </div>

        {item.isCustom && onRemoveCustom ? (
          <button
            type="button"
            aria-label={`Hapus minus custom ${item.label}`}
            onClick={() => onRemoveCustom(item.id)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rose-200/80 bg-white/80 text-rose-600 transition hover:bg-rose-100 active:scale-95"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label={`Status QC untuk ${item.label}`}
          className="inline-flex rounded-full border border-white/80 bg-slate-200/60 p-0.5"
        >
          <button
            type="button"
            aria-pressed={!item.isIssue}
            onClick={() => onToggleIssue(item.id, false)}
            className={
              !item.isIssue
                ? "inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-xs transition"
                : "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
            }
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>Aman (Rp 0)</span>
          </button>
          <button
            type="button"
            aria-pressed={item.isIssue}
            onClick={() => onToggleIssue(item.id, true)}
            className={
              item.isIssue
                ? "inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white shadow-xs transition"
                : "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
            }
          >
            <MinusCircle className="h-3 w-3" aria-hidden="true" />
            <span>Minus</span>
          </button>
        </div>

        {item.isIssue ? (
          <div className="relative flex w-36 items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 text-xs font-semibold text-rose-600"
            >
              -Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={`Nominal potongan untuk ${item.label}`}
              value={formatDigits(item.deductionAmount)}
              onChange={handleAmountChange}
              placeholder="0"
              className="w-full rounded-xl border border-rose-300/90 bg-white/90 py-1.5 pr-2.5 pl-9 text-right text-xs font-bold text-rose-700 tabular-nums outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-300/60"
            />
          </div>
        ) : (
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            Potongan Rp 0
          </span>
        )}
      </div>
    </div>
  );
}
