import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  size = "md",
  variant = "marketing",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "marketing" | "app";
}) {
  const text =
    size === "lg"
      ? "text-xl md:text-2xl"
      : size === "sm"
        ? "text-base"
        : "text-lg md:text-xl";

  const nameGradient =
    variant === "marketing"
      ? "from-white via-cyan-100 to-sky-200"
      : "from-foreground via-cyan-700 to-sky-700 dark:from-white dark:via-cyan-200 dark:to-sky-200";

  return (
    <span className={cn("inline-flex items-baseline gap-1.5 font-semibold tracking-tight", text, className)}>
      <span className={cn("font-heading bg-gradient-to-r bg-clip-text text-transparent", nameGradient)}>
        OralScreen
      </span>
      <span className="rounded-md bg-cyan-500/20 px-1.5 py-0.5 text-[0.65em] font-bold uppercase tracking-widest text-cyan-700 ring-1 ring-cyan-500/30 dark:text-cyan-200 dark:ring-cyan-400/30">
        AI
      </span>
    </span>
  );
}
