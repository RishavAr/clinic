import { Skeleton } from "@/components/ui/skeleton";

export default function CaseDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-6 w-48" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="min-h-[280px] rounded-2xl" />
        <Skeleton className="min-h-[200px] rounded-2xl" />
      </div>
      <Skeleton className="min-h-[220px] w-full rounded-2xl" />
    </div>
  );
}
