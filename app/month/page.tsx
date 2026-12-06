"use client";

import { useBudget } from "@/lib/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  accrualDays,
  accrualStartDay,
  carryFromPreviousMonths,
  spentInMonth,
  totalMonthBudget,
} from "@/lib/calc";
import { formatMonthTitle, formatMoney, pluralDays } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function MonthPage() {
  const { data, loaded } = useBudget();

  if (!loaded) return null;

  const settings = data.settings;
  if (!settings) {
    return (
      <p className="text-sm text-muted-foreground">
        Сначала настройте бюджет на вкладке «Настройки».
      </p>
    );
  }

  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const budget = totalMonthBudget(settings, data.expenses, now);
  const spent = spentInMonth(data.expenses, y, m, settings.createdAt);
  const remaining = budget - spent;
  const carry = settings.carryOver
    ? carryFromPreviousMonths(settings, data.expenses, now)
    : 0;
  const dim = accrualDays(settings, y, m);
  const daysLeft = new Date(y, m + 1, 0).getDate() - now.getDate() + 1;
  const daysSinceStart = now.getDate() - accrualStartDay(settings, y, m) + 1;
  const avgPerDay = daysSinceStart > 0 ? spent / daysSinceStart : 0;
  const perDayLeft = remaining / daysLeft;
  const progress = budget > 0 ? Math.min(100, (spent / budget) * 100) : 100;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">{formatMonthTitle(now)}</h1>

      <Card
        className={cn(
          "text-white shadow-lg ring-0",
          remaining >= 0
            ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-600/25"
            : "bg-gradient-to-br from-red-500 to-rose-600 shadow-red-600/25"
        )}
      >
        <CardHeader className="pb-2">
          <CardDescription className="text-white/80">
            Осталось на месяц
          </CardDescription>
          <CardTitle className="text-4xl tabular-nums text-white">
            {formatMoney(remaining)}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-white/80">
            <span>Потрачено: {formatMoney(spent)}</span>
            <span>Бюджет: {formatMoney(budget)}</span>
          </div>
          {settings.carryOver && (
            <p className="text-xs text-white/70">
              Включён перенос: {carry >= 0 ? "+" : ""}
              {formatMoney(carry)} с прошлых месяцев.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Можно тратить в день</CardDescription>
            <CardTitle
              className={cn(
                "text-2xl tabular-nums",
                perDayLeft >= 0 ? "text-emerald-600" : "text-red-600"
              )}
            >
              {formatMoney(perDayLeft)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            остаток ÷ {daysLeft} {pluralDays(daysLeft)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Средний расход в день</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatMoney(avgPerDay)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            за {daysSinceStart} {pluralDays(daysSinceStart)} учёта
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        Дневной лимит {formatMoney(settings.dailyLimit)} × {dim}{" "}
        {pluralDays(dim)}
        {settings.carryOver ? " + перенос с прошлых месяцев" : ""}. Остаток
        месяца {settings.carryOver ? "переносится дальше" : "сгорает"}.
      </p>
    </div>
  );
}
