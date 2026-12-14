"use client";

import { useState } from "react";
import { History, Smartphone } from "lucide-react";
import {
  UnitInfoForm,
  type UnitFormValues,
} from "@/components/UnitInfoForm";
import { DEFAULT_TARGET_PROFIT, REGION_TYPES } from "@/data/qcPresets";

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

  const handleUnitFormChange = (next: Partial<UnitFormValues>) => {
    setUnitForm((prev) => ({ ...prev, ...next }));
  };

  return (
    <main className="flex flex-1 flex-col gap-4">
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
    </main>
  );
}
