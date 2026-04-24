import type { Fee } from "@/lib/types";

const STATUS_COLORS: Record<Fee["status"], string> = {
  paid: "bg-green-100 text-green-700",
  unpaid: "bg-yellow-100 text-yellow-700",
  overdue: "bg-red-100 text-red-700",
  waived: "bg-gray-100 text-gray-600",
};

export default function FeesTable({
  fees,
  readOnly = false,
}: {
  fees: Fee[];
  readOnly?: boolean;
}) {
  if (fees.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center text-sm text-gray-400">
        No fee records found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {["Student", "Fee Type", "Amount", "Due Date", "Paid Date", "Status"].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
              >
                {h}
              </th>
            ))}
            {!readOnly && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {fees.map((f) => {
            const student = f.students as
              | { student_id: string; first_name: string; last_name: string }
              | undefined;
            return (
              <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  {student ? (
                    <div>
                      <p className="font-medium">
                        {student.first_name} {student.last_name}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">{student.student_id}</p>
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-700">{f.fee_type}</td>
                <td className="px-4 py-3 font-medium">
                  ₱{Number(f.amount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-3 text-gray-500">{f.due_date}</td>
                <td className="px-4 py-3 text-gray-500">{f.paid_date ?? "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[f.status]}`}
                  >
                    {f.status}
                  </span>
                </td>
                {!readOnly && (
                  <td className="px-4 py-3 text-right">
                    <button className="text-xs text-blue-600 hover:underline">Edit</button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
