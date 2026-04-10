import Link from "next/link";
import { NewPatientWorkflow } from "@/components/patients/new-patient-workflow";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export default function NewPatientPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
            Patient workspace
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            New patient & uploads
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            Create a logical patient folder (database + blob prefix{" "}
            <span className="font-mono text-xs">patients/&lt;id&gt;/…</span>). Upload multiple PNG/JPEG images in one
            session.
          </p>
        </div>
        <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline" }), "shrink-0 self-start")}>
          Back to dashboard
        </Link>
      </div>
      <NewPatientWorkflow />
    </div>
  );
}
