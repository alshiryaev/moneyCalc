import type { Expense, Settings } from "./types";

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function spentOnDate(expenses: Expense[], isoDate: string): number {
  return expenses
    .filter((e) => e.date === isoDate)
    .reduce((sum, e) => sum + e.amount, 0);
}

export function spentInMonth(
  expenses: Expense[],
  year: number,
  monthIndex: number,
  sinceISO?: string
): number {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}-`;
  return expenses
    .filter(
      (e) => e.date.startsWith(prefix) && (!sinceISO || e.date >= sinceISO)
    )
    .reduce((sum, e) => sum + e.amount, 0);
}

/**
 * День месяца, с которого начисляется лимит: 1-е число,
 * а в первый месяц учёта — дата старта (createdAt).
 */
export function accrualStartDay(
  settings: Settings,
  year: number,
  monthIndex: number
): number {
  const start = parseISODate(settings.createdAt);
  return year === start.getFullYear() && monthIndex === start.getMonth()
    ? start.getDate()
    : 1;
}

/** Сколько дней месяца участвуют в начислении лимита */
export function accrualDays(
  settings: Settings,
  year: number,
  monthIndex: number
): number {
  return daysInMonth(year, monthIndex) - accrualStartDay(settings, year, monthIndex) + 1;
}

/** Бюджет месяца без переноса: дневной лимит × дни начисления */
export function monthLimit(
  settings: Settings,
  year: number,
  monthIndex: number
): number {
  return settings.dailyLimit * accrualDays(settings, year, monthIndex);
}

/**
 * Перенос с прошлых месяцев: сумма (лимит месяца − потрачено) по всем
 * завершённым месяцам начиная с месяца createdAt. Может быть отрицательным.
 */
export function carryFromPreviousMonths(
  settings: Settings,
  expenses: Expense[],
  ref: Date
): number {
  let carry = 0;
  const start = parseISODate(settings.createdAt);
  let y = start.getFullYear();
  let m = start.getMonth();
  while (y < ref.getFullYear() || (y === ref.getFullYear() && m < ref.getMonth())) {
    carry +=
      monthLimit(settings, y, m) -
      spentInMonth(expenses, y, m, settings.createdAt);
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  return carry;
}

/** Полный бюджет текущего месяца: лимит месяца + перенос (если включён) */
export function totalMonthBudget(
  settings: Settings,
  expenses: Expense[],
  ref: Date
): number {
  const carry = settings.carryOver
    ? carryFromPreviousMonths(settings, expenses, ref)
    : 0;
  return monthLimit(settings, ref.getFullYear(), ref.getMonth()) + carry;
}

/**
 * Доступно сегодня: лимит × прошедшие дни учёта в этом месяце (в первый
 * месяц — от даты старта, дальше — от 1-го числа) − потрачено с начала
 * учёта (+ перенос с прошлых месяцев, если включён).
 * Отрицательное значение — перерасход.
 */
export function availableToday(
  settings: Settings,
  expenses: Expense[],
  today: Date
): number {
  const y = today.getFullYear();
  const m = today.getMonth();
  const accrued = settings.dailyLimit * (today.getDate() - accrualStartDay(settings, y, m) + 1);
  const spent = spentInMonth(expenses, y, m, settings.createdAt);
  const carry = settings.carryOver
    ? carryFromPreviousMonths(settings, expenses, today)
    : 0;
  return accrued + carry - spent;
}
