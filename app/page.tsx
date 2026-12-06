"use client";

import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useBudget } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  availableToday,
  monthLimit,
  spentInMonth,
  spentOnDate,
  toISODate,
  totalMonthBudget,
} from "@/lib/calc";
import { formatDateLong, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function TodayPage() {
  const { data, loaded, addExpense, deleteExpense } = useBudget();
  const [amount, setAmount] = useState("");
  const [comment, setComment] = useState("");
  const [date, setDate] = useState("");

  if (!loaded) return null;

  const settings = data.settings;
  if (!settings) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Добро пожаловать в moneyCalc</CardTitle>
          <CardDescription>
            Укажите доход и дневной лимит на повседневные траты — приложение
            будет считать, сколько можно потратить сегодня, а непотраченный
            остаток переносить на завтра.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" render={<Link href="/settings" />}>
            Настроить бюджет
          </Button>
        </CardContent>
      </Card>
    );
  }

  const now = new Date();
  const todayISO = toISODate(now);
  const available = availableToday(settings, data.expenses, now);
  const spentToday = spentOnDate(data.expenses, todayISO);
  const spentMonth = spentInMonth(
    data.expenses,
    now.getFullYear(),
    now.getMonth(),
    settings.createdAt
  );
  const limitMonth = monthLimit(settings, now.getFullYear(), now.getMonth());
  const budgetMonth = totalMonthBudget(settings, data.expenses, now);
  const remainingMonth = budgetMonth - spentMonth;
  const todayExpenses = data.expenses.filter((e) => e.date === todayISO);

  // Бюджет на начало дня = доступно сейчас + уже потраченное сегодня
  const dayStartBudget = available + spentToday;
  const progress =
    dayStartBudget > 0
      ? Math.min(100, (spentToday / dayStartBudget) * 100)
      : spentToday > 0
        ? 100
        : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) return;
    addExpense(value, comment.trim(), date || todayISO);
    setAmount("");
    setComment("");
    setDate("");
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">
        Сегодня, {formatDateLong(todayISO)}
      </h1>

      <Card
        className={cn(
          "text-white shadow-lg ring-0",
          available >= 0
            ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-600/25"
            : "bg-gradient-to-br from-red-500 to-rose-600 shadow-red-600/25"
        )}
      >
        <CardHeader className="pb-2">
          <CardDescription className="text-white/80">
            Доступно сегодня
          </CardDescription>
          <CardTitle className="text-4xl tabular-nums text-white">
            {formatMoney(available)}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex flex-col gap-1 text-sm text-white/80">
            <span>Потрачено сегодня: {formatMoney(spentToday)}</span>
            <span>
              Месяц: {formatMoney(spentMonth)} из {formatMoney(limitMonth)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Осталось на месяц</CardDescription>
          <CardTitle
            className={cn(
              "text-3xl tabular-nums",
              remainingMonth >= 0 ? "text-emerald-600" : "text-red-600"
            )}
          >
            {formatMoney(remainingMonth)}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          из бюджета {formatMoney(budgetMonth)}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Добавить трату</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex gap-2">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="amount">Сумма, ₽</Label>
                <Input
                  id="amount"
                  inputMode="decimal"
                  placeholder="500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="date">Дата</Label>
                <Input
                  id="date"
                  type="date"
                  value={date || todayISO}
                  min={settings.createdAt}
                  max={todayISO}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="comment">Комментарий</Label>
              <Input
                id="comment"
                placeholder="обед, такси…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="w-full">
              Добавить
            </Button>
          </form>
        </CardContent>
      </Card>

      {todayExpenses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Траты сегодня</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y">
            {todayExpenses.map((e) => (
              <div key={e.id} className="flex items-center gap-2 py-2">
                <span className="flex-1 truncate text-sm">
                  {e.comment || "Без комментария"}
                </span>
                <span className="text-sm font-medium tabular-nums">
                  {formatMoney(e.amount)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Удалить трату"
                  onClick={() => deleteExpense(e.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
