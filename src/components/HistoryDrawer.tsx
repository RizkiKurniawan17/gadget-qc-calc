"use client";

import { useEffect } from "react";
import { FolderOpen, History, Trash2, X } from "lucide-react";
import {
  formatRupiah,
  getDealStatus,
  getMaxBuyPrice,
  getTotalDeduction,
} from "@/lib/calculator";
import type { DealStatus, QCSession } from "@/types/qc";

interface HistoryDrawerProps {
  isOpen: boolean;
  sessions: readonly QCSession[];
  onClose: () => void;
  onLoadSession: (session: QCSession) => void;
  onDeleteSession: (id: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const DEAL_BADGE_STYLES: Record<DealStatus, string> = {
  worth_it: "bg-emerald-500/15 text-emerald-800 border-emerald-300/80",
  negotiate: "bg-amber-500/15 text-amber-800 border-amber-300/80",
  skip: "bg-rose-500/15 text-rose-800 border-rose-300/80",
  incomplete: "bg-slate-500/10 text-slate-600 border-slate-300/70",
};

function formatDateLabel(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return dateFormatter.format(parsed);
}

export function HistoryDrawer({
  isOpen,
  sessions,
  onClose,
  onLoadSession,
  onDeleteSession,
}: HistoryDrawerProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/35 p-3 backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <div
        className="liquid-glass flex max-h-[82dvh] w-full max-w-lg flex-col rounded-3xl p-4 shadow-2xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="liquid-pill flex h-9 w-9 items-center justify-center text-sky-700">
              <History className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="history-drawer-title"
                className="text-base font-bold text-slate-900"
              >
                Riwayat QC
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {sessions.length} sesi tersimpan di perangkat ini
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup riwayat QC"
            onClick={onClose}
            className="liquid-pill flex h-9 w-9 items-center justify-center text-slate-700 hover:bg-white/90"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5">
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-white/75 bg-white/55 px-4 py-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Belum ada riwayat QC
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tekan tombol Simpan di halaman utama untuk menyimpan hasil
                inspeksi COD.
              </p>
            </div>
          ) : (
            sessions.map((session) => {
              const totalDeduction = getTotalDeduction(session.items);
              const maxBuyPrice = getMaxBuyPrice(
                session.marketPrice,
                session.targetProfit,
                totalDeduction
              );
              const deal = getDealStatus(
                session.askingPrice,
                maxBuyPrice,
                session.marketPrice
              );
              const issueCount = session.items.filter((i) => i.isIssue).length;
              const title = session.modelName.trim() || "Unit Tanpa Nama";

              return (
                <article
                  key={session.id}
                  className="rounded-2xl border border-white/80 bg-white/70 p-3.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {session.regionType} • {formatDateLabel(session.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${DEAL_BADGE_STYLES[deal.status]}`}
                    >
                      {deal.label}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-slate-600 tabular-nums">
                      Max Nego:{" "}
                      <strong className="font-bold text-slate-900">
                        {formatRupiah(maxBuyPrice)}
                      </strong>
                    </span>
                    <span className="text-rose-700 tabular-nums">
                      {issueCount} minus (-{formatRupiah(totalDeduction)})
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadSession(session)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700 active:scale-[0.98]"
                    >
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Muat ke Form</span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Hapus riwayat ${title}`}
                      onClick={() => onDeleteSession(session.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-white/85 text-rose-600 transition hover:bg-rose-50 active:scale-95"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
