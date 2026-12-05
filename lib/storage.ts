import { emptyData, type StorageData } from "./types";

export const STORAGE_KEY = "moneycalc:v1";

export function loadData(): StorageData {
  if (typeof window === "undefined") return emptyData;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData;
    const parsed = JSON.parse(raw) as Partial<StorageData>;
    if (parsed?.version !== 1) return emptyData;
    return {
      version: 1,
      settings: parsed.settings ?? null,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return emptyData;
  }
}

export function saveData(data: StorageData): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearData(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}
