import { DashboardContent } from "@/components/content/dashboard-content";
import { tableData } from "@/data/statistics";

export default function SSGDashboard() {
  return <DashboardContent statistics={tableData} />;
}
