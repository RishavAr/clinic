import { redirect } from "next/navigation";
import { getServerEnv } from "@/lib/env";
import { SignupForm } from "@/components/signup-form";

type PageProps = { searchParams: Promise<{ next?: string }> };

export default async function SignupPage({ searchParams }: PageProps) {
  const env = getServerEnv();
  const sp = await searchParams;
  if (!env.SIGNUP_ENABLED) {
    const q = new URLSearchParams();
    if (sp.next) q.set("next", sp.next);
    redirect(q.toString() ? `/login?${q}` : "/login");
  }
  return <SignupForm />;
}
