const moneyFmt = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 2,
});

export function formatMoney(n: number): string {
  return `${moneyFmt.format(Math.round(n * 100) / 100)} ₽`;
}

const dayFmt = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
});

/** "5 декабря" */
export function formatDateLong(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return dayFmt.format(new Date(y, m - 1, d));
}

const monthFmt = new Intl.DateTimeFormat("ru-RU", {
  month: "long",
  year: "numeric",
});

/** "Декабрь 2026" */
export function formatMonthTitle(d: Date): string {
  const s = monthFmt.format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "день";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
  return "дней";
}
