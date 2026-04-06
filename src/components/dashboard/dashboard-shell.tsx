"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UserButton,
  useUser,
} from "@clerk/nextjs";
import {
  Activity,
  Apple,
  Footprints,
  Gauge,
  Home,
  Leaf,
  Settings,
} from "lucide-react";
import { motion } from "framer-motion";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ProfileThemeSync } from "@/components/dashboard/profile-theme-sync";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/nutrition", label: "Nutrition", icon: Leaf },
  { href: "/dashboard/meals", label: "Meals", icon: Apple },
  { href: "/dashboard/steps", label: "Steps", icon: Footprints },
  { href: "/dashboard/workouts", label: "Burn", icon: Activity },
  { href: "/dashboard/bmi", label: "BMI", icon: Gauge },
  { href: "/dashboard/settings", label: "You", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <div className="relative min-h-dvh pb-24 md:pb-8">
      <ProfileThemeSync />
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2">
            <motion.div
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-lg font-black text-primary-foreground shadow-lg"
              whileTap={{ scale: 0.95 }}
            >
              F
            </motion.div>
            <div className="leading-tight">
              <p className="font-display text-base font-bold tracking-tight">
                FitWithMe
              </p>
              <p className="text-xs text-muted-foreground">
                Hey{user?.firstName ? `, ${user.firstName}` : ""}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-10 w-10 rounded-xl ring-2 ring-primary/30",
                },
              }}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="sticky top-20 hidden h-[calc(100dvh-6rem)] w-56 shrink-0 flex-col gap-1 md:flex">
          {nav.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <span
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/15 text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
              </Link>
            );
          })}
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-background/90 px-2 py-2 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg justify-between gap-1">
          {nav.slice(0, 5).map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/dashboard/settings"
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium",
              pathname.startsWith("/dashboard/settings")
                ? "text-primary"
                : "text-muted-foreground"
            )}
          >
            <Settings className="h-5 w-5" />
            <span>You</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
