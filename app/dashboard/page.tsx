import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single<Pick<Profile, "role">>();

  if (!profile) redirect("/login");

  switch (profile.role) {
    case "admissions":
      redirect("/dashboard/admissions");
    case "finance":
      redirect("/dashboard/finance");
    case "audit":
      redirect("/dashboard/audit");
    default:
      redirect("/login");
  }
}
