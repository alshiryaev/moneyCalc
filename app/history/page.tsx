"use client";

import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import { useBudget } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toISODate } from "@/lib/calc";
import { formatDateLong, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Expense } from "@/lib/types";

export default function HistoryPage() {
  const { data, loaded, deleteExpense } = useBudget();

  const groups = useMemo(() => {
    const map = new Map<string, Expense[]>();
    const sorted = [...data.expenses].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    for (const e of sorted) {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    }
    return [...map.entries()];
  }, [data.expenses]);

  if (!loaded) return null;

  const todayISO = toISODate(new Date());

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">История трат</h1>

      {groups.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Пока нет ни одной траты. Добавьте первую на главном экране.
        </p>
      )}

      {groups.map(([date, expenses]) => {
        const total = expenses.reduce((s, e) => s + e.amount, 0);
        const overLimit =
          data.settings !== null && total > data.settings.dailyLimit;
        return (
          <Card key={date}>
            <CardContent className="flex flex-col divide-y pt-6">
              <div className="flex items-baseline justify-between pb-2">
                <span className="text-sm font-medium">
                  {formatDateLong(date)}
                  {date === todayISO && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      сегодня
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    overLimit && "text-red-600"
                  )}
                >
                  {formatMoney(total)}
                </span>
              </div>
              {expenses.map((e) => (
                <div key={e.id} className="flex items-center gap-2 py-2">
                  <span className="flex-1 truncate text-sm text-muted-foreground">
                    {e.comment || "Без комментария"}
                  </span>
                  <span className="text-sm tabular-nums">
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
        );
      })}
    </div>
  );
}
