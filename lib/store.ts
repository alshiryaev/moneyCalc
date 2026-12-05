"use client";

import { useSyncExternalStore } from "react";
import { toISODate } from "./calc";
import { clearData, loadData, saveData, STORAGE_KEY } from "./storage";
import {
  emptyData,
  type Expense,
  type Settings,
  type StorageData,
} from "./types";

let cache: StorageData | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): StorageData {
  if (cache === null) cache = loadData();
  return cache;
}

function getServerSnapshot(): StorageData {
  return emptyData;
}

function getLoadedSnapshot(): boolean {
  return true;
}

function getServerLoadedSnapshot(): boolean {
  return false;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  // Синхронизация между вкладками: localStorage изменился извне — сбрасываем кэш
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) {
      cache = null;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function mutate(fn: (d: StorageData) => StorageData): void {
  cache = fn(getSnapshot());
  saveData(cache);
  listeners.forEach((l) => l());
}

export function addExpense(amount: number, comment: string, date?: string): void {
  const expense: Expense = {
    id: crypto.randomUUID(),
    date: date ?? toISODate(new Date()),
    amount,
    comment,
  };
  mutate((d) => ({ ...d, expenses: [...d.expenses, expense] }));
}

export function deleteExpense(id: string): void {
  mutate((d) => ({ ...d, expenses: d.expenses.filter((e) => e.id !== id) }));
}

export function saveSettings(s: Omit<Settings, "createdAt">): void {
  mutate((d) => ({
    ...d,
    settings: { ...s, createdAt: d.settings?.createdAt ?? toISODate(new Date()) },
  }));
}

export function resetAll(): void {
  clearData();
  cache = emptyData;
  listeners.forEach((l) => l());
}

export function useBudget() {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const loaded = useSyncExternalStore(
    subscribe,
    getLoadedSnapshot,
    getServerLoadedSnapshot
  );
  return { data, loaded, addExpense, deleteExpense, saveSettings, resetAll };
}
