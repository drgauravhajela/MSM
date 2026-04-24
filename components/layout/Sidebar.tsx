"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import type { Profile, UserRole } from "@/lib/types";

const NAV_ITEMS: Record<UserRole, { href: string; label: string }[]> = {
  admissions: [{ href: "/dashboard/admissions", label: "Student Records" }],
  finance: [{ href: "/dashboard/finance", label: "Fee Management" }],
  audit: [
    { href: "/dashboard/audit", label: "Audit Dashboard" },
  ],
};

const ROLE_BADGE: Record<UserRole, string> = {
  admissions: "bg-green-100 text-green-800",
  finance: "bg-purple-100 text-purple-800",
  audit: "bg-amber-100 text-amber-800",
};

export default function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const navItems = NAV_ITEMS[profile.role] ?? [];

  return (
    <aside className="flex w-56 flex-col bg-blue-900 text-white">
      <div className="flex h-16 items-center px-5 border-b border-blue-800">
        <span className="text-lg font-bold tracking-tight">FCU Records</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              pathname.startsWith(href)
                ? "bg-blue-700 text-white"
                : "text-blue-200 hover:bg-blue-800 hover:text-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-blue-800 px-4 py-4 space-y-2">
        <p className="text-xs text-blue-300 truncate">{profile.full_name ?? "—"}</p>
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${ROLE_BADGE[profile.role]}`}
        >
          {profile.role}
        </span>
        <form action={logout} className="pt-1">
          <button
            type="submit"
            className="w-full rounded-lg border border-blue-700 px-3 py-1.5 text-xs text-blue-200 hover:bg-blue-800 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
