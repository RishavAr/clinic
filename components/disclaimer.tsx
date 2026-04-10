import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function Disclaimer() {
  return (
    <Alert className="max-w-3xl border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-50">
      <AlertTitle>Important</AlertTitle>
      <AlertDescription>
        This tool is for screening support only and does not provide a diagnosis. Clinical decisions remain with licensed
        providers.
      </AlertDescription>
    </Alert>
  );
}
