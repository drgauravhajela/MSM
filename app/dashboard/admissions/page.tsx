import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentsTable from "@/components/ui/StudentsTable";
import type { Student } from "@/lib/types";

export default async function AdmissionsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS enforces admissions-only access; a finance/audit user gets [] rows
  const { data: students, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
        Failed to load students: {error.message}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Records</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage enrolled students</p>
        </div>
        <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
          {students?.length ?? 0} students
        </span>
      </div>
      <StudentsTable students={(students as Student[]) ?? []} />
    </div>
  );
}
