"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  History,
  Smartphone,
} from "lucide-react";
import type { CustomIssuePayload } from "@/components/AddCustomIssueForm";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { NegotiationSummaryBar } from "@/components/NegotiationSummaryBar";
import { QCChecklist } from "@/components/QCChecklist";
import {
  UnitInfoForm,
  type UnitFormValues,
} from "@/components/UnitInfoForm";
import {
  createInitialQCCheckItems,
  DEFAULT_TARGET_PROFIT,
  REGION_TYPES,
} from "@/data/qcPresets";
import { useQCHistory } from "@/hooks/useQCHistory";
import {
  generateNegoSummary,
  getDealStatus,
  getMaxBuyPrice,
  getTotalDeduction,
  sanitizeAmount,
} from "@/lib/calculator";
import type { QCCheckItem, QCSession } from "@/types/qc";

const INITIAL_UNIT_FORM: UnitFormValues = {
  modelName: "",
  regionType: REGION_TYPES[0],
  askingPrice: 0,
  marketPrice: 0,
  targetProfit: DEFAULT_TARGET_PROFIT,
  notes: "",
};

export default function HomePage() {
  const [unitForm, setUnitForm] = useState<UnitFormValues>(INITIAL_UNIT_FORM);
  const [items, setItems] = useState<QCCheckItem[]>(createInitialQCCheckItems);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "failed">(
    "idle"
  );
  const saveTimerRef = useRef<number | null>(null);

  const { history, isMounted, saveSession, deleteSession } = useQCHistory();

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const handleUnitFormChange = useCallback((next: Partial<UnitFormValues>) => {
    setUnitForm((prev) => ({ ...prev, ...next }));
  }, []);

  const handleToggleIssue = useCallback((id: string, isIssue: boolean) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isIssue } : item))
    );
  }, []);

  const handleChangeDeduction = useCallback((id: string, amount: number) => {
    const safeAmount = sanitizeAmount(amount);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, deductionAmount: safeAmount } : item
      )
    );
  }, []);

  const handleAddCustomIssue = useCallback((payload: CustomIssuePayload) => {
    const newItem: QCCheckItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category: payload.category,
      label: payload.label,
      isIssue: true,
      deductionAmount: sanitizeAmount(payload.deductionAmount),
      isCustom: true,
    };
    setItems((prev) => [...prev, newItem]);
  }, []);

  const handleRemoveCustomIssue = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleResetSession = useCallback(() => {
    setUnitForm(INITIAL_UNIT_FORM);
    setItems(createInitialQCCheckItems());
  }, []);

  const handleSaveToHistory = () => {
    const { persisted } = saveSession({
      modelName: unitForm.modelName.trim(),
      regionType: unitForm.regionType,
      askingPrice: unitForm.askingPrice,
      marketPrice: unitForm.marketPrice,
      targetProfit: unitForm.targetProfit,
      items,
      notes: unitForm.notes.trim() || undefined,
    });

    setSaveStatus(persisted ? "saved" : "failed");
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      setSaveStatus("idle");
    }, 2000);
  };

  const handleLoadSession = useCallback((session: QCSession) => {
    setUnitForm({
      modelName: session.modelName,
      regionType: session.regionType,
      askingPrice: session.askingPrice,
      marketPrice: session.marketPrice,
      targetProfit: session.targetProfit,
      notes: session.notes ?? "",
    });
    setItems(session.items.map((item) => ({ ...item })));
    setIsHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleCloseHistory = useCallback(() => {
    setIsHistoryOpen(false);
  }, []);

  const totalDeduction = getTotalDeduction(items);
  const maxBuyPrice = getMaxBuyPrice(
    unitForm.marketPrice,
    unitForm.targetProfit,
    totalDeduction
  );
  const deal = getDealStatus(
    unitForm.askingPrice,
    maxBuyPrice,
    unitForm.marketPrice
  );
  const summaryText = generateNegoSummary({
    ...unitForm,
    items,
  });

  return (
    <>
      <main className="flex flex-1 flex-col gap-5 pb-36">
        <header className="liquid-glass sticky top-3 z-20 flex items-center justify-between gap-2 rounded-3xl px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="liquid-pill flex h-10 w-10 shrink-0 items-center justify-center text-[#0b2275]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-[#0b2275] uppercase">
                COD Inspector
              </p>
              <h1 className="truncate text-base leading-tight font-bold text-slate-900">
                Gadget QC &amp; Nego
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span role="status" aria-live="polite" className="sr-only">
              {saveStatus === "saved"
                ? "Sesi QC berhasil disimpan ke riwayat."
                : saveStatus === "failed"
                  ? "Gagal menyimpan sesi QC ke penyimpanan lokal."
                  : ""}
            </span>

            <button
              type="button"
              onClick={handleSaveToHistory}
              aria-label="Simpan sesi QC ke riwayat"
              className={
                saveStatus === "saved"
                  ? "inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition"
                  : saveStatus === "failed"
                    ? "inline-flex min-h-11 items-center gap-1.5 rounded-full bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition"
                    : "liquid-pill inline-flex min-h-11 items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-white/95"
              }
            >
              {saveStatus === "saved" ? (
                <>
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Tersimpan!</span>
                </>
              ) : saveStatus === "failed" ? (
                <>
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Gagal Simpan</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4 text-[#0b2275]" aria-hidden="true" />
                  <span>Simpan</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Buka riwayat QC"
              onClick={() => setIsHistoryOpen(true)}
              className="liquid-pill relative flex min-h-11 min-w-11 items-center justify-center text-slate-800 hover:bg-white/95"
            >
              <History className="h-5 w-5" aria-hidden="true" />
              {isMounted && history.length > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0b2275] px-1 text-[10px] font-bold text-white tabular-nums shadow-xs">
                  {history.length}
                </span>
              ) : null}
            </button>
          </div>
        </header>

        <UnitInfoForm values={unitForm} onChange={handleUnitFormChange} />

        <QCChecklist
          items={items}
          onToggleIssue={handleToggleIssue}
          onChangeDeduction={handleChangeDeduction}
          onAddCustomIssue={handleAddCustomIssue}
          onRemoveCustomIssue={handleRemoveCustomIssue}
        />
      </main>

      <NegotiationSummaryBar
        totalDeduction={totalDeduction}
        maxBuyPrice={maxBuyPrice}
        deal={deal}
        summaryText={summaryText}
        onReset={handleResetSession}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        sessions={isMounted ? history : []}
        onClose={handleCloseHistory}
        onLoadSession={handleLoadSession}
        onDeleteSession={deleteSession}
      />
    </>
  );
}
