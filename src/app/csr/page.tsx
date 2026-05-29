"use client";

import { useStatistics } from "@/components/data-fetching/use-statistics";
import { DashboardContent } from "@/components/content/dashboard-content";
import { DashboardSkeleton } from "@/components/content/skeletons/skeletons";

export default function CSRDashboard() {
  const { data, loading } = useStatistics();
  if (loading || !data) return <DashboardSkeleton />;
  return <DashboardContent statistics={data} />;
}
