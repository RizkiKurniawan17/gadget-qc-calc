"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, RotateCcw, X } from "lucide-react";
import { formatRupiah } from "@/lib/calculator";
import type { DealIndicator, DealStatus } from "@/types/qc";

interface NegotiationSummaryBarProps {
  totalDeduction: number;
  maxBuyPrice: number;
  deal: DealIndicator;
  summaryText: string;
  onReset: () => void;
}

const DEAL_BADGE_STYLES: Record<DealStatus, string> = {
  worth_it:
    "border-emerald-300/90 bg-emerald-500/15 text-emerald-800",
  negotiate:
    "border-amber-300/90 bg-amber-500/15 text-amber-800",
  skip:
    "border-rose-300/90 bg-rose-500/15 text-rose-800",
  incomplete:
    "border-slate-300/80 bg-slate-500/10 text-slate-600",
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below if clipboard API is blocked
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function NegotiationSummaryBar({
  totalDeduction,
  maxBuyPrice,
  deal,
  summaryText,
  onReset,
}: NegotiationSummaryBarProps) {
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const success = await copyTextToClipboard(summaryText);
    if (!success) {
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleRequestReset = () => {
    setConfirmReset(true);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setConfirmReset(false);
    }, 4000);
  };

  const handleConfirmReset = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    setConfirmReset(false);
    onReset();
  };

  const handleCancelReset = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    setConfirmReset(false);
  };

  return (
    <aside
      aria-label="Ringkasan hasil negosiasi"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="liquid-glass pointer-events-auto mx-auto w-full max-w-lg rounded-3xl p-3.5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Harga Nego Maksimal
            </p>
            <p className="mt-0.5 truncate text-xl leading-tight font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-2xl">
              {formatRupiah(maxBuyPrice)}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold ${DEAL_BADGE_STYLES[deal.status]}`}
          >
            {deal.label}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Total Potongan:{" "}
            <strong className="font-bold text-rose-700 tabular-nums">
              -{formatRupiah(totalDeduction)}
            </strong>
          </span>
          {deal.status === "negotiate" || deal.status === "skip" ? (
            <span className="truncate text-[11px] font-medium text-slate-500 tabular-nums">
              Lebih {formatRupiah(deal.gap)}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={
              copied
                ? "inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                : "inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
            }
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Ringkasan</span>
              </>
            )}
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-2xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-95"
              >
                Yakin Reset?
              </button>
              <button
                type="button"
                aria-label="Batalkan reset sesi"
                onClick={handleCancelReset}
                className="liquid-pill flex h-10 w-10 items-center justify-center text-slate-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label="Reset sesi QC"
              onClick={handleRequestReset}
              className="liquid-pill flex h-10 w-10 shrink-0 items-center justify-center text-slate-700 hover:bg-white/90"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
