export interface Settings {
  monthlyIncome: number;
  dailyLimit: number;
  /** Переносить остаток (и перерасход) на следующий месяц */
  carryOver: boolean;
  /** ISO-дата начала учёта, от неё считается перенос между месяцами */
  createdAt: string;
}

export interface Expense {
  id: string;
  /** Локальная дата в формате YYYY-MM-DD */
  date: string;
  amount: number;
  comment: string;
}

export interface StorageData {
  version: 1;
  settings: Settings | null;
  expenses: Expense[];
}

export const emptyData: StorageData = {
  version: 1,
  settings: null,
  expenses: [],
};
