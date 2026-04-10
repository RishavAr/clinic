import { NewCaseForm } from "@/components/new-case-form";

export default function NewCasePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
          New intake
        </p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">New scan case</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Use a clinic-generated patient reference ID only. Do not enter names or other PHI.
        </p>
      </div>
      <NewCaseForm />
    </div>
  );
}
