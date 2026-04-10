import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { LogoutButton } from "@/components/logout-button";
import { Wordmark } from "@/components/marketing/wordmark";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-background to-slate-100/80 dark:from-slate-950 dark:via-background dark:to-slate-950">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-card/85 shadow-sm backdrop-blur-md dark:bg-card/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-8">
            <Link
              href="/dashboard"
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50"
            >
              <Wordmark size="sm" variant="app" />
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground sm:flex" aria-label="Main">
              <Link href="/dashboard" className="transition-colors hover:text-foreground">
                Patients
              </Link>
              <Link
                href="/patients/new"
                className={cn(
                  "transition-colors hover:text-foreground",
                  "rounded-md px-2 py-1 hover:bg-cyan-500/10 hover:text-cyan-800 dark:hover:text-cyan-300",
                )}
              >
                New patient
              </Link>
              <Link href="/dashboard/legacy-cases" className="transition-colors hover:text-foreground">
                Legacy cases
              </Link>
              <Link href="/cases/new" className="transition-colors hover:text-foreground">
                New case
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:hidden">
            <Link href="/patients/new" className="text-sm font-medium text-cyan-700 dark:text-cyan-400">
              New patient
            </Link>
          </div>
          <LogoutButton />
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</div>
      <footer className="mt-auto border-t border-border/60 bg-card/60 py-5 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4">
          <Disclaimer />
        </div>
      </footer>
    </div>
  );
}
