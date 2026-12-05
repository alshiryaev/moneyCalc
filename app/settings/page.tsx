"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBudget } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoney } from "@/lib/format";
import type { Settings } from "@/lib/types";

function SettingsForm({ initial }: { initial: Settings | null }) {
  const { saveSettings } = useBudget();
  const router = useRouter();
  const [income, setIncome] = useState(
    initial ? String(initial.monthlyIncome) : ""
  );
  const [limit, setLimit] = useState(initial ? String(initial.dailyLimit) : "");
  const [carryOver, setCarryOver] = useState(initial?.carryOver ?? false);

  const incomeValue = Number(income.replace(",", "."));
  const limitValue = Number(limit.replace(",", "."));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(limitValue) || limitValue <= 0) return;
    saveSettings({
      monthlyIncome: Number.isFinite(incomeValue) ? incomeValue : 0,
      dailyLimit: limitValue,
      carryOver,
    });
    router.push("/");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Бюджет</CardTitle>
        <CardDescription>
          Дневной лимит — это повседневные траты: еда, транспорт, мелочи.
          Аренда, кредиты и подписки сюда не входят.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="income">Доход в месяц, ₽</Label>
            <Input
              id="income"
              inputMode="decimal"
              placeholder="100000"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
            />
            {Number.isFinite(incomeValue) && incomeValue > 0 && (
              <p className="text-xs text-muted-foreground">
                Это ≈ {formatMoney(incomeValue / 30)} в день, если тратить весь
                доход
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="limit">Дневной лимит, ₽</Label>
            <Input
              id="limit"
              inputMode="decimal"
              placeholder="1000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
            {Number.isFinite(limitValue) && limitValue > 0 && (
              <p className="text-xs text-muted-foreground">
                ≈ {formatMoney(limitValue * 30)} в месяц на повседневные траты
              </p>
            )}
          </div>

          <div className="flex items-start gap-2">
            <Checkbox
              id="carry"
              checked={carryOver}
              onCheckedChange={(v) => setCarryOver(v === true)}
            />
            <Label htmlFor="carry" className="font-normal leading-snug">
              Переносить остаток на следующий месяц
              <span className="block text-xs text-muted-foreground">
                Если выключено — каждый месяц начинается с чистого листа
              </span>
            </Label>
          </div>

          <Button type="submit" className="w-full">
            Сохранить
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  const { data, loaded, resetAll } = useBudget();

  if (!loaded) return null;

  const handleReset = () => {
    if (window.confirm("Удалить все данные: настройки и всю историю трат?")) {
      resetAll();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Настройки</h1>

      <SettingsForm
        key={data.settings ? "existing" : "new"}
        initial={data.settings}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Данные</CardTitle>
          <CardDescription>
            Всё хранится локально в вашем браузере (localStorage).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" className="w-full" onClick={handleReset}>
            Сбросить все данные
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
