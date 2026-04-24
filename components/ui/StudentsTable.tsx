import type { Student } from "@/lib/types";

const STATUS_COLORS: Record<Student["enrollment_status"], string> = {
  enrolled: "bg-green-100 text-green-700",
  on_leave: "bg-yellow-100 text-yellow-700",
  dropped: "bg-red-100 text-red-700",
  graduated: "bg-blue-100 text-blue-700",
};

export default function StudentsTable({
  students,
  readOnly = false,
}: {
  students: Student[];
  readOnly?: boolean;
}) {
  if (students.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center text-sm text-gray-400">
        No student records found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {["Student ID", "Name", "Email", "Program", "Year", "Status"].map((h) => (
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
          {students.map((s) => (
            <tr key={s.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.student_id}</td>
              <td className="px-4 py-3 font-medium">
                {s.first_name} {s.last_name}
              </td>
              <td className="px-4 py-3 text-gray-500">{s.email}</td>
              <td className="px-4 py-3 text-gray-700">{s.program}</td>
              <td className="px-4 py-3 text-center text-gray-700">{s.year_level}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[s.enrollment_status]}`}
                >
                  {s.enrollment_status.replace("_", " ")}
                </span>
              </td>
              {!readOnly && (
                <td className="px-4 py-3 text-right">
                  <button className="text-xs text-blue-600 hover:underline">Edit</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
