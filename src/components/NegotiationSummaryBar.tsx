"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Copy, RotateCcw, X } from "lucide-react";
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
    textarea.setAttribute("aria-hidden", "true");
    textarea.tabIndex = -1;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(0, text.length);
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
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle"
  );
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
    setCopyStatus(success ? "copied" : "failed");
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus("idle");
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
      <div className="liquid-glass-strong pointer-events-auto mx-auto w-full max-w-lg rounded-3xl p-3.5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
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

        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-700">
          <span>
            Total Potongan:{" "}
            <strong className="font-bold text-rose-700 tabular-nums">
              -{formatRupiah(totalDeduction)}
            </strong>
          </span>
          {deal.status === "negotiate" || deal.status === "skip" ? (
            <span className="truncate text-[11px] font-medium text-slate-600 tabular-nums">
              Lebih {formatRupiah(deal.gap)}
            </span>
          ) : null}
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copyStatus === "copied"
            ? "Ringkasan negosiasi berhasil disalin ke clipboard."
            : copyStatus === "failed"
              ? "Gagal menyalin ringkasan ke clipboard."
              : ""}
        </span>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={
              copyStatus === "copied"
                ? "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                : copyStatus === "failed"
                  ? "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                  : "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#0b2275] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#081a5c] active:scale-[0.98]"
            }
          >
            {copyStatus === "copied" ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Tersalin!</span>
              </>
            ) : copyStatus === "failed" ? (
              <>
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <span>Gagal Salin</span>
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
                className="min-h-11 rounded-2xl bg-rose-700 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-800 active:scale-95"
              >
                Yakin Reset?
              </button>
              <button
                type="button"
                aria-label="Batalkan reset sesi"
                onClick={handleCancelReset}
                className="liquid-pill flex min-h-11 min-w-11 items-center justify-center text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label="Reset sesi QC"
              onClick={handleRequestReset}
              className="liquid-pill flex min-h-11 min-w-11 shrink-0 items-center justify-center text-slate-800 hover:bg-white/95"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
