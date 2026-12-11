"use client";

import { RepositoriesDashboard } from "@/components/features/dashboard/repositories-dashboard";
import { RequireAuth } from "@/components/providers/require-auth";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <RepositoriesDashboard />
    </RequireAuth>
  );
}
