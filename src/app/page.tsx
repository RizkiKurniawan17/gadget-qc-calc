"use client";

import { useState } from "react";
import { History, Smartphone } from "lucide-react";
import type { CustomIssuePayload } from "@/components/AddCustomIssueForm";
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
import {
  generateNegoSummary,
  getDealStatus,
  getMaxBuyPrice,
  getTotalDeduction,
  sanitizeAmount,
} from "@/lib/calculator";
import type { QCCheckItem } from "@/types/qc";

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

  const handleUnitFormChange = (next: Partial<UnitFormValues>) => {
    setUnitForm((prev) => ({ ...prev, ...next }));
  };

  const handleToggleIssue = (id: string, isIssue: boolean) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isIssue } : item))
    );
  };

  const handleChangeDeduction = (id: string, amount: number) => {
    const safeAmount = sanitizeAmount(amount);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, deductionAmount: safeAmount } : item
      )
    );
  };

  const handleAddCustomIssue = (payload: CustomIssuePayload) => {
    const newItem: QCCheckItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category: payload.category,
      label: payload.label,
      isIssue: true,
      deductionAmount: sanitizeAmount(payload.deductionAmount),
      isCustom: true,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveCustomIssue = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetSession = () => {
    setUnitForm(INITIAL_UNIT_FORM);
    setItems(createInitialQCCheckItems());
  };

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
        <header className="liquid-glass sticky top-3 z-20 flex items-center justify-between rounded-3xl px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="liquid-pill flex h-10 w-10 items-center justify-center text-sky-600">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-sky-700 uppercase">
                COD Inspector
              </p>
              <h1 className="text-base leading-tight font-bold text-slate-900">
                Gadget QC &amp; Nego
              </h1>
            </div>
          </div>

          <button
            type="button"
            aria-label="Buka riwayat QC"
            disabled
            className="liquid-pill flex h-10 w-10 items-center justify-center text-slate-700 disabled:opacity-60"
          >
            <History className="h-5 w-5" aria-hidden="true" />
          </button>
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
    </>
  );
}
