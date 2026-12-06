"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, History, Settings2, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Сегодня", icon: Wallet },
  { href: "/history", label: "История", icon: History },
  { href: "/month", label: "Месяц", icon: CalendarDays },
  { href: "/settings", label: "Настройки", icon: Settings2 },
];

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-md">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs transition-colors",
                active ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
