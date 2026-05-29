import { Suspense } from "react";
import { DashboardContent } from "@/components/content/dashboard-content";
import { DashboardSkeleton } from "@/components/content/skeletons/skeletons";
import type { TableData } from "@/data/statistics";

export const dynamic = "force-dynamic";

async function fetchStatistics(): Promise<TableData[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/statistics`, { cache: "no-store" });
  return res.json();
}

async function AsyncDashboard() {
  const statistics = await fetchStatistics();
  return <DashboardContent statistics={statistics} />;
}

export default function RSCStreamDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AsyncDashboard />
    </Suspense>
  );
}
