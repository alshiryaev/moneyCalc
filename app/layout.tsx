import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppNav } from "@/components/app-nav";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "moneyCalc — дневной бюджет",
  description:
    "Учёт повседневных трат с дневным лимитом и переносом остатка",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-gradient-to-b from-accent/50 via-muted/30 to-muted/30 font-sans">
        <main className="mx-auto w-full max-w-md flex-1 px-4 pb-24 pt-6">
          {children}
        </main>
        <AppNav />
      </body>
    </html>
  );
}
