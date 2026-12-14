"use client";

import { useCallback, useEffect, useState } from "react";
import {
  sanitizeAmount,
  sanitizeMultiLineText,
  sanitizeSingleLineText,
} from "@/lib/calculator";
import type { QCCategory, QCCheckItem, QCSession } from "@/types/qc";

const STORAGE_KEY = "gadget-qc-history-v1";
const MAX_HISTORY_ITEMS = 50;
const MAX_ITEMS_PER_SESSION = 100;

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

  const safeId = sanitizeSingleLineText(raw.id, 80);
  const safeLabel = sanitizeSingleLineText(raw.label, 120);
  if (!safeId || !safeLabel) {
    return null;
  }

  return {
    id: safeId,
    category: raw.category,
    label: safeLabel,
    description:
      typeof raw.description === "string"
        ? sanitizeSingleLineText(raw.description, 240) || undefined
        : undefined,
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

  const safeId = sanitizeSingleLineText(raw.id, 80);
  if (!safeId) {
    return null;
  }

  const parsedItems: QCCheckItem[] = [];
  const seenItemIds = new Set<string>();
  for (const item of raw.items.slice(0, MAX_ITEMS_PER_SESSION)) {
    const validItem = parseCheckItem(item);
    if (validItem && !seenItemIds.has(validItem.id)) {
      seenItemIds.add(validItem.id);
      parsedItems.push(validItem);
    }
  }

  const parsedDate = new Date(raw.createdAt);
  const safeCreatedAt = Number.isNaN(parsedDate.getTime())
    ? new Date(0).toISOString()
    : parsedDate.toISOString();

  return {
    id: safeId,
    modelName: sanitizeSingleLineText(raw.modelName, 120),
    regionType: sanitizeSingleLineText(raw.regionType, 40) || "Resmi iBox",
    askingPrice: sanitizeAmount(raw.askingPrice),
    marketPrice: sanitizeAmount(raw.marketPrice),
    targetProfit: sanitizeAmount(raw.targetProfit),
    items: parsedItems,
    notes:
      typeof raw.notes === "string"
        ? sanitizeMultiLineText(raw.notes, 500) || undefined
        : undefined,
    createdAt: safeCreatedAt,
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
    const seenIds = new Set<string>();
    for (const entry of parsed.slice(0, MAX_HISTORY_ITEMS)) {
      const validSession = parseSession(entry);
      if (validSession && !seenIds.has(validSession.id)) {
        seenIds.add(validSession.id);
        sessions.push(validSession);
      }
    }
    return sessions;
  } catch {
    return [];
  }
}

function persistHistory(sessions: readonly QCSession[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch {
    return false;
  }
}

export type NewSessionInput = Omit<QCSession, "id" | "createdAt">;

export interface SaveSessionResult {
  session: QCSession;
  persisted: boolean;
}

export function useQCHistory() {
  const [isMounted, setIsMounted] = useState(false);
  const [history, setHistory] = useState<QCSession[]>([]);

  useEffect(() => {
    setHistory(readStoredHistory());
    setIsMounted(true);
  }, []);

  const saveSession = useCallback(
    (input: NewSessionInput): SaveSessionResult => {
      const session: QCSession = {
        id: `qc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        modelName: sanitizeSingleLineText(input.modelName, 120),
        regionType: sanitizeSingleLineText(input.regionType, 40) || "Resmi iBox",
        askingPrice: sanitizeAmount(input.askingPrice),
        marketPrice: sanitizeAmount(input.marketPrice),
        targetProfit: sanitizeAmount(input.targetProfit),
        items: input.items.slice(0, MAX_ITEMS_PER_SESSION).map((item) => ({
          ...item,
          label: sanitizeSingleLineText(item.label, 120),
          deductionAmount: sanitizeAmount(item.deductionAmount),
        })),
        notes: input.notes
          ? sanitizeMultiLineText(input.notes, 500) || undefined
          : undefined,
        createdAt: new Date().toISOString(),
      };

      const next = [session, ...history].slice(0, MAX_HISTORY_ITEMS);
      const persisted = persistHistory(next);
      if (persisted) {
        setHistory(next);
      }

      return { session, persisted };
    },
    [history]
  );

  const deleteSession = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    if (persistHistory([])) {
      setHistory([]);
    }
  }, []);

  return {
    history,
    isMounted,
    saveSession,
    deleteSession,
    clearHistory,
  };
}
