# moneyCalc

Личный трекер повседневных трат с дневным лимитом и переносом остатка.
Веб-приложение без бэкенда: все данные хранятся в `localStorage` браузера.

## Стек

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS 4** + **shadcn/ui** (на Base UI, не Radix — у Button вместо `asChild` используется проп `render`)
- **lucide-react** — иконки
- Хранение: `localStorage`, ключ `moneycalc:v1`

## Команды

```bash
npm run dev    # разработка
npm run build  # продакшн-сборка (включает проверку типов)
npm run lint   # ESLint
npm run start  # запуск собранной версии
```

## Структура

```
app/
  page.tsx           # «Сегодня»: доступная сумма, остаток месячного бюджета, форма траты, траты за день
  history/page.tsx   # «История»: траты по дням, итог дня красным при превышении лимита
  month/page.tsx     # «Месяц»: бюджет, остаток, «можно тратить в день», средний расход
  settings/page.tsx  # «Настройки»: доход, дневной лимит, перенос остатка, сброс данных
  layout.tsx         # Общий layout: шрифт Inter (cyrillic), нижняя навигация
lib/
  types.ts           # Settings, Expense, StorageData
  calc.ts            # Вся бизнес-логика (чистые функции)
  storage.ts         # Чтение/запись localStorage
  store.ts           # Реактивный стор на useSyncExternalStore + хук useBudget()
components/
  app-nav.tsx        # Нижняя навигация
  ui/                # Компоненты shadcn/ui
```

## Бизнес-логика (lib/calc.ts)

Хранятся только настройки и траты; всё остальное — производные, вычисляемые на лету.

- `Settings.createdAt` — дата старта учёта. Начисление лимита идёт **от неё**, а не с 1-го числа: первый месяц — частичный.
- **Доступно сегодня** = `dailyLimit × (день месяца − день старта начисления + 1) − потрачено с createdAt (+ перенос)`.
- Перерасход дня переносится на следующие дни (формула симметрична).
- `carryOver` (настройка): если включён — остаток/перерасход месяца переносится на следующий месяц, если выключен — сгорает.
- Траты с датой раньше `createdAt` не участвуют в расчётах; поле даты в форме ограничено `min = createdAt`.

## Соглашения

- Язык интерфейса — русский; суммы форматируются через `Intl.NumberFormat("ru-RU")` + « ₽» (`lib/format.ts`).
- Цвета: **красный** — лимит нарушен (итог дня > дневного лимита в истории; отрицательный доступный остаток), **зелёный** — положительный остаток. Акцент темы — изумрудный (`--primary`); главные суммы показаны на градиентных hero-карточках (изумрудный градиент, при перерасходе — красный), внутри них текст `text-white`/`text-white/80` и белый кастомный прогресс-бар вместо `Progress`.
- Даты хранятся строками `YYYY-MM-DD` в **локальном** времени (`toISODate`), не через `toISOString()` (UTC-сдвиг).
- Изменения данных — только через действия из `lib/store.ts` (`addExpense`, `deleteExpense`, `saveSettings`, `resetAll`); компоненты не трогают `localStorage` напрямую.
- setState в эффектах запрещён линтером — стор построен на `useSyncExternalStore`; локальное состояние форм инициализируется лениво (маунт после `loaded`, `key` для сброса).

## Планы

- Планы и идеи ведутся в [ROADMAP.md](ROADMAP.md) — обновляй его, когда берём что-то в работу или меняем приоритеты; сделанное переноси в «Сделано» с датой.
- При переезде на сервер (PostgreSQL + Prisma) меняется только `lib/storage.ts` / `lib/store.ts` — интерфейс и страницы не трогаем.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
