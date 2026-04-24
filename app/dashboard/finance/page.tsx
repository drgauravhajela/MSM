import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FeesTable from "@/components/ui/FeesTable";
import type { Fee } from "@/lib/types";

export default async function FinancePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS only allows finance role to query fees
  const { data: fees, error } = await supabase
    .from("fees")
    .select(`
      *,
      students (
        student_id,
        first_name,
        last_name
      )
    `)
    .order("due_date", { ascending: true });

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
        Failed to load fees: {error.message}
      </div>
    );
  }

  const unpaid = fees?.filter((f) => f.status !== "paid") ?? [];
  const totalDue = unpaid.reduce((sum, f) => sum + Number(f.amount), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track and manage student fees</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Records" value={fees?.length ?? 0} />
        <StatCard label="Unpaid / Overdue" value={unpaid.length} accent="red" />
        <StatCard
          label="Total Outstanding"
          value={`₱ ${totalDue.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`}
          accent="orange"
        />
      </div>

      <FeesTable fees={(fees as Fee[]) ?? []} />
    </div>
  );
}

function StatCard({
  label,
  value,
  accent = "blue",
}: {
  label: string;
  value: string | number;
  accent?: "blue" | "red" | "orange";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
    orange: "bg-orange-50 text-orange-700",
  };
  return (
    <div className={`rounded-xl p-4 ${colors[accent]}`}>
      <p className="text-xs font-medium opacity-75">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
