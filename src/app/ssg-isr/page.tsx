import { DashboardContent } from "@/components/content/dashboard-content";
import { safeFetch } from "@/lib/isr-fetch";
import { tableData } from "@/data/statistics";
import type { TableData } from "@/data/statistics";

export const revalidate = 60;

async function fetchStatistics(): Promise<TableData[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  return safeFetch<TableData[]>(
    `${baseUrl}/api/statistics`,
    tableData
  );
}

export default async function ISRDashboard() {
  const statistics = await fetchStatistics();
  return <DashboardContent statistics={statistics} />;
}
