export type QCCategory =
  | "screen"
  | "battery"
  | "camera"
  | "connectivity"
  | "physical";

export type RegionType = "Resmi iBox" | "Inter All Operator" | "WiFi Only";

export interface QCCheckItem {
  id: string;
  category: QCCategory;
  label: string;
  description?: string;
  isIssue: boolean;
  deductionAmount: number;
  isCustom?: boolean;
}

export interface QCSession {
  id: string;
  modelName: string;
  regionType: string;
  askingPrice: number;
  marketPrice: number;
  targetProfit: number;
  items: QCCheckItem[];
  notes?: string;
  createdAt: string;
}

export type DealStatus = "worth_it" | "negotiate" | "skip" | "incomplete";

export interface DealIndicator {
  status: DealStatus;
  label: string;
  gap: number;
}

export interface QCCategoryMeta {
  id: QCCategory;
  label: string;
  shortLabel: string;
}
