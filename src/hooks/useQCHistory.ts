"use client";

import { useCallback, useEffect, useState } from "react";
import { sanitizeAmount } from "@/lib/calculator";
import type { QCCategory, QCCheckItem, QCSession } from "@/types/qc";

const STORAGE_KEY = "gadget-qc-history-v1";
const MAX_HISTORY_ITEMS = 50;

const VALID_CATEGORIES: readonly QCCategory[] = [
  "screen",
  "battery",
  "camera",
  "connectivity",
  "physical",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCategory(value: unknown): value is QCCategory {
  return (
    typeof value === "string" &&
    VALID_CATEGORIES.includes(value as QCCategory)
  );
}

function parseCheckItem(raw: unknown): QCCheckItem | null {
  if (!isRecord(raw)) {
    return null;
  }
  if (
    typeof raw.id !== "string" ||
    !isValidCategory(raw.category) ||
    typeof raw.label !== "string" ||
    typeof raw.isIssue !== "boolean" ||
    typeof raw.deductionAmount !== "number"
  ) {
    return null;
  }

  return {
    id: raw.id,
    category: raw.category,
    label: raw.label,
    description:
      typeof raw.description === "string" ? raw.description : undefined,
    isIssue: raw.isIssue,
    deductionAmount: sanitizeAmount(raw.deductionAmount),
    isCustom: typeof raw.isCustom === "boolean" ? raw.isCustom : undefined,
  };
}

function parseSession(raw: unknown): QCSession | null {
  if (!isRecord(raw)) {
    return null;
  }
  if (
    typeof raw.id !== "string" ||
    typeof raw.modelName !== "string" ||
    typeof raw.regionType !== "string" ||
    typeof raw.askingPrice !== "number" ||
    typeof raw.marketPrice !== "number" ||
    typeof raw.targetProfit !== "number" ||
    !Array.isArray(raw.items) ||
    typeof raw.createdAt !== "string"
  ) {
    return null;
  }

  const parsedItems: QCCheckItem[] = [];
  for (const item of raw.items) {
    const validItem = parseCheckItem(item);
    if (validItem) {
      parsedItems.push(validItem);
    }
  }

  return {
    id: raw.id,
    modelName: raw.modelName,
    regionType: raw.regionType,
    askingPrice: sanitizeAmount(raw.askingPrice),
    marketPrice: sanitizeAmount(raw.marketPrice),
    targetProfit: sanitizeAmount(raw.targetProfit),
    items: parsedItems,
    notes: typeof raw.notes === "string" ? raw.notes : undefined,
    createdAt: raw.createdAt,
  };
}

function readStoredHistory(): QCSession[] {
  try {
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) {
      return [];
    }
    const parsed: unknown = JSON.parse(rawText);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const sessions: QCSession[] = [];
    for (const entry of parsed) {
      const validSession = parseSession(entry);
      if (validSession) {
        sessions.push(validSession);
      }
    }
    return sessions;
  } catch {
    return [];
  }
}

function persistHistory(sessions: readonly QCSession[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

export type NewSessionInput = Omit<QCSession, "id" | "createdAt">;

export function useQCHistory() {
  const [isMounted, setIsMounted] = useState(false);
  const [history, setHistory] = useState<QCSession[]>([]);

  useEffect(() => {
    setHistory(readStoredHistory());
    setIsMounted(true);
  }, []);

  const saveSession = useCallback((input: NewSessionInput): QCSession => {
    const session: QCSession = {
      ...input,
      id: `qc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      askingPrice: sanitizeAmount(input.askingPrice),
      marketPrice: sanitizeAmount(input.marketPrice),
      targetProfit: sanitizeAmount(input.targetProfit),
      items: input.items.map((item) => ({
        ...item,
        deductionAmount: sanitizeAmount(item.deductionAmount),
      })),
      createdAt: new Date().toISOString(),
    };

    setHistory((prev) => {
      const next = [session, ...prev].slice(0, MAX_HISTORY_ITEMS);
      persistHistory(next);
      return next;
    });

    return session;
  }, []);

  const deleteSession = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    persistHistory([]);
  }, []);

  return {
    history,
    isMounted,
    saveSession,
    deleteSession,
    clearHistory,
  };
}
