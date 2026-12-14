"use client";

import { useEffect, useRef } from "react";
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
  worth_it: "bg-emerald-500/15 text-emerald-900 border-emerald-300/90",
  negotiate: "bg-amber-500/15 text-amber-900 border-amber-300/90",
  skip: "bg-rose-500/15 text-rose-900 border-rose-300/90",
  incomplete: "bg-slate-500/10 text-slate-700 border-slate-300/80",
};

const CLOSED_BY_ATTR: Record<string, string> = { closedby: "any" };

function formatDateLabel(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return dateFormatter.format(parsed);
}

function isPointerOutside(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export function HistoryDrawer({
  isOpen,
  sessions,
  onClose,
  onLoadSession,
  onDeleteSession,
}: HistoryDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Progressive enhancement fallback for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) {
      return;
    }

    let pressedOutside = false;
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isPointerOutside(event, dialog);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isPointerOutside(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="history-drawer-title"
      onClose={onClose}
      className="history-dialog"
      {...CLOSED_BY_ATTR}
    >
      <div className="liquid-glass-strong flex max-h-[82dvh] w-full flex-col rounded-3xl p-4 shadow-2xl sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="liquid-pill flex h-10 w-10 items-center justify-center text-[#0b2275]">
              <History className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h1
                id="history-drawer-title"
                className="text-base font-bold text-slate-900"
              >
                Riwayat QC
              </h1>
              <p className="text-xs text-slate-600 tabular-nums">
                {sessions.length} sesi tersimpan di perangkat ini
              </p>
            </div>
          </div>

          <button
            type="button"
            autoFocus
            aria-label="Tutup riwayat QC"
            onClick={() => dialogRef.current?.close()}
            className="liquid-pill flex min-h-11 min-w-11 items-center justify-center text-slate-800 hover:bg-white/95"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto pr-0.5">
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-white/80 bg-white/65 px-4 py-10 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Belum ada riwayat QC
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Tekan tombol Simpan di halaman utama untuk menyimpan hasil
                inspeksi COD.
              </p>
            </div>
          ) : (
            <ul role="list" className="flex flex-col gap-2.5">
              {sessions.map((session) => {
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
                  <li
                    key={session.id}
                    className="rounded-2xl border border-white/85 bg-white/75 p-3.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-slate-900">
                          {title}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {session.regionType} •{" "}
                          {formatDateLabel(session.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${DEAL_BADGE_STYLES[deal.status]}`}
                      >
                        {deal.label}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-2 text-xs">
                      <span className="text-slate-700 tabular-nums">
                        Max Nego:{" "}
                        <strong className="font-bold text-slate-900">
                          {formatRupiah(maxBuyPrice)}
                        </strong>
                      </span>
                      <span className="font-medium text-rose-700 tabular-nums">
                        {issueCount} minus (-{formatRupiah(totalDeduction)})
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadSession(session)}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0b2275] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#081a5c] active:scale-[0.98]"
                      >
                        <FolderOpen className="h-4 w-4" aria-hidden="true" />
                        <span>Muat ke Form</span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Hapus riwayat ${title}`}
                        onClick={() => onDeleteSession(session.id)}
                        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-white/90 text-rose-700 transition hover:bg-rose-50 active:scale-95"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
