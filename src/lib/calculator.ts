import type { DealIndicator, QCCheckItem, QCSession } from "@/types/qc";

export const MAX_AMOUNT = 1_000_000_000;

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const NEGOTIATE_THRESHOLD_RATIO = 0.15;
const UNSAFE_CONTROL_AND_BIDI_REGEX =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

export function sanitizeAmount(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.min(MAX_AMOUNT, Math.round(value));
}

export function sanitizeSingleLineText(value: string, maxLength = 120): string {
  return value
    .replace(UNSAFE_CONTROL_AND_BIDI_REGEX, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultiLineText(value: string, maxLength = 500): string {
  return value
    .replace(UNSAFE_CONTROL_AND_BIDI_REGEX, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLength);
}

export function getTotalDeduction(items: readonly QCCheckItem[]): number {
  const sum = items.reduce((total, item) => {
    if (!item.isIssue) {
      return total;
    }
    return total + sanitizeAmount(item.deductionAmount);
  }, 0);
  return sanitizeAmount(sum);
}

export function getMaxBuyPrice(
  marketPrice: number,
  targetProfit: number,
  totalDeduction: number
): number {
  const safeMarket = sanitizeAmount(marketPrice);
  const safeProfit = sanitizeAmount(targetProfit);
  const safeDeduction = sanitizeAmount(totalDeduction);

  return Math.max(0, safeMarket - safeProfit - safeDeduction);
}

export function getDealStatus(
  askingPrice: number,
  maxBuyPrice: number,
  marketPrice?: number
): DealIndicator {
  const safeAsking = sanitizeAmount(askingPrice);
  const safeMaxBuy = sanitizeAmount(maxBuyPrice);
  const safeMarket =
    marketPrice === undefined ? undefined : sanitizeAmount(marketPrice);

  if (safeAsking === 0 || (safeMarket !== undefined && safeMarket === 0)) {
    return {
      status: "incomplete",
      label: "Isi Harga Dulu",
      gap: 0,
    };
  }

  if (safeAsking <= safeMaxBuy) {
    return {
      status: "worth_it",
      label: "Worth It / Gas",
      gap: safeMaxBuy - safeAsking,
    };
  }

  const gap = safeAsking - safeMaxBuy;
  if (safeMaxBuy === 0) {
    return {
      status: "skip",
      label: "Skip / Kemahalan",
      gap,
    };
  }

  const overRatio = gap / safeMaxBuy;
  if (overRatio <= NEGOTIATE_THRESHOLD_RATIO) {
    return {
      status: "negotiate",
      label: "Perlu Nego",
      gap,
    };
  }

  return {
    status: "skip",
    label: "Skip / Kemahalan",
    gap,
  };
}

export function formatRupiah(amount: number): string {
  const safeValue = Number.isFinite(amount)
    ? Math.min(MAX_AMOUNT, Math.max(-MAX_AMOUNT, Math.round(amount)))
    : 0;
  return rupiahFormatter.format(safeValue);
}

export type NegoSummaryInput = Pick<
  QCSession,
  | "modelName"
  | "regionType"
  | "askingPrice"
  | "marketPrice"
  | "targetProfit"
  | "items"
  | "notes"
>;

export function generateNegoSummary(session: NegoSummaryInput): string {
  const unitName = sanitizeSingleLineText(session.modelName, 120) || "Unit HP";
  const region =
    sanitizeSingleLineText(session.regionType, 40) || "Tidak disebutkan";
  const askingPrice = sanitizeAmount(session.askingPrice);
  const totalDeduction = getTotalDeduction(session.items);
  const maxBuyPrice = getMaxBuyPrice(
    session.marketPrice,
    session.targetProfit,
    totalDeduction
  );
  const issueItems = session.items.filter((item) => item.isIssue);

  const lines: string[] = [
    `Halo Kak, izin sampaikan hasil pengecekan unit ${unitName} (${region}):`,
    "",
  ];

  if (askingPrice > 0) {
    lines.push(`• Harga penawaran awal: ${formatRupiah(askingPrice)}`);
  }

  if (issueItems.length === 0) {
    lines.push(
      "• Hasil cek QC: Kondisi fisik & fungsi terpantau aman (tanpa minus)."
    );
  } else {
    lines.push("• Catatan temuan / minus:");
    for (const item of issueItems) {
      const safeLabel = sanitizeSingleLineText(item.label, 120) || "Minus";
      const deduction = sanitizeAmount(item.deductionAmount);
      lines.push(
        `  - ${safeLabel} (est. penyesuaian ${formatRupiah(deduction)})`
      );
    }
    lines.push(`• Total penyesuaian kondisi: ${formatRupiah(totalDeduction)}`);
  }

  const trimmedNotes = session.notes
    ? sanitizeMultiLineText(session.notes, 500)
    : "";
  if (trimmedNotes) {
    lines.push(`• Catatan tambahan: ${trimmedNotes}`);
  }

  lines.push("");

  if (maxBuyPrice > 0) {
    lines.push(
      `Dengan mempertimbangkan kondisi unit di atas, apakah boleh saya ambil di angka ${formatRupiah(maxBuyPrice)}? Terima kasih Kak.`
    );
  } else {
    lines.push(
      "Dengan mempertimbangkan estimasi biaya perbaikan di atas, harganya belum masuk di budget saya Kak. Terima kasih banyak."
    );
  }

  return lines.join("\n");
}
