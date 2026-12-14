"use client";

import {
  BatteryCharging,
  Camera,
  Smartphone,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import {
  AddCustomIssueForm,
  type CustomIssuePayload,
} from "@/components/AddCustomIssueForm";
import { QCCheckItemRow } from "@/components/QCCheckItemRow";
import { formatRupiah, getTotalDeduction } from "@/lib/calculator";
import type { QCCategory, QCCheckItem } from "@/types/qc";

interface QCChecklistProps {
  items: readonly QCCheckItem[];
  onToggleIssue: (id: string, isIssue: boolean) => void;
  onChangeDeduction: (id: string, amount: number) => void;
  onAddCustomIssue: (payload: CustomIssuePayload) => void;
  onRemoveCustomIssue: (id: string) => void;
}

interface ChecklistGroup {
  id: string;
  title: string;
  categories: readonly QCCategory[];
  icon: LucideIcon;
}

const CHECKLIST_GROUPS: readonly ChecklistGroup[] = [
  {
    id: "screen",
    title: "Layar & Biometrik",
    categories: ["screen"],
    icon: Smartphone,
  },
  {
    id: "battery",
    title: "Baterai & Performa",
    categories: ["battery"],
    icon: BatteryCharging,
  },
  {
    id: "camera",
    title: "Kamera & Audio",
    categories: ["camera"],
    icon: Camera,
  },
  {
    id: "connectivity-physical",
    title: "Konektivitas & Fisik",
    categories: ["connectivity", "physical"],
    icon: Wifi,
  },
] as const;

export function QCChecklist({
  items,
  onToggleIssue,
  onChangeDeduction,
  onAddCustomIssue,
  onRemoveCustomIssue,
}: QCChecklistProps) {
  const issueCount = items.filter((item) => item.isIssue).length;
  const totalDeduction = getTotalDeduction(items);

  return (
    <section
      aria-labelledby="qc-checklist-heading"
      className="flex flex-col gap-3.5"
    >
      <div className="flex items-center justify-between px-1">
        <div>
          <h2
            id="qc-checklist-heading"
            className="text-sm font-bold tracking-tight text-slate-900"
          >
            2. Checklist Inspeksi QC
          </h2>
          <p className="text-xs text-slate-600">
            Tandai minus &amp; sesuaikan potongan servis
          </p>
        </div>

        <span
          className={
            issueCount > 0
              ? "rounded-full border border-rose-200 bg-rose-100/90 px-3 py-1 text-xs font-bold text-rose-800 tabular-nums"
              : "liquid-pill px-3 py-1 text-xs font-semibold text-emerald-800"
          }
        >
          {issueCount > 0
            ? `${issueCount} minus • -${formatRupiah(totalDeduction)}`
            : "Semua Aman"}
        </span>
      </div>

      {CHECKLIST_GROUPS.map((group) => {
        const groupItems = items.filter((item) =>
          group.categories.includes(item.category)
        );
        const groupIssueCount = groupItems.filter((item) => item.isIssue).length;
        const GroupIcon = group.icon;

        return (
          <div
            key={group.id}
            className="liquid-glass qc-group-card rounded-3xl p-4 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="liquid-pill flex h-8 w-8 items-center justify-center text-[#0b2275]">
                  <GroupIcon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {group.title}
                </h3>
              </div>

              <span
                className={
                  groupIssueCount > 0
                    ? "rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 tabular-nums"
                    : "rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums"
                }
              >
                {groupIssueCount > 0 ? `${groupIssueCount} minus` : "Aman"}
              </span>
            </div>

            <ul role="list" className="flex flex-col gap-2.5">
              {groupItems.map((item) => (
                <li key={item.id}>
                  <QCCheckItemRow
                    item={item}
                    onToggleIssue={onToggleIssue}
                    onChangeDeduction={onChangeDeduction}
                    onRemoveCustom={onRemoveCustomIssue}
                  />
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      <AddCustomIssueForm onAdd={onAddCustomIssue} />
    </section>
  );
}
