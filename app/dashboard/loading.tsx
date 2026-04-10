import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-2xl p-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        <Skeleton className="mt-6 h-9 w-28" />
      </div>
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row">
        <Skeleton className="h-9 flex-1 max-w-md" />
        <Skeleton className="h-9 w-full sm:w-[200px]" />
        <Skeleton className="h-9 w-20" />
      </div>
      <div className="rounded-2xl border border-border/80 p-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-4 h-12 w-full" />
        <Skeleton className="mt-2 h-12 w-full" />
        <Skeleton className="mt-2 h-12 w-full" />
      </div>
    </div>
  );
}
