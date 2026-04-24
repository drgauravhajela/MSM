import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentsTable from "@/components/ui/StudentsTable";
import FeesTable from "@/components/ui/FeesTable";
import type { Student, Fee } from "@/lib/types";

export default async function AuditPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Audit role has read-only SELECT on both tables via RLS
  const [{ data: students }, { data: fees }] = await Promise.all([
    supabase.from("students").select("*").order("student_id"),
    supabase
      .from("fees")
      .select("*, students(student_id, first_name, last_name)")
      .order("due_date"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audit Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Read-only view across all records</p>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Students</h2>
        <StudentsTable students={(students as Student[]) ?? []} readOnly />
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Fees</h2>
        <FeesTable fees={(fees as Fee[]) ?? []} readOnly />
      </section>
    </div>
  );
}
