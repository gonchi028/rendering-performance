import { DashboardContent } from "@/components/content/dashboard-content";
import type { TableData } from "@/data/statistics";

export const dynamic = "force-dynamic";

async function fetchStatistics(): Promise<TableData[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/statistics`, { cache: "no-store" });
  return res.json();
}

export default async function RSCDashboard() {
  const statistics = await fetchStatistics();
  return <DashboardContent statistics={statistics} />;
}
