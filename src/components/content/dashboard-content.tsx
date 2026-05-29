import { Icon } from "@/components/ui/icons";
import type { TableData } from "@/data/statistics";

type DashboardContentProps = {
  statistics: TableData[];
};

export function DashboardContent({ statistics }: DashboardContentProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Views" value="456,789" change="12.5%" status="up" />
        <MetricCard title="Total Revenue" value="$23,456" change="8.2%" status="up" />
        <MetricCard title="Active Users" value="2,345" change="3.1%" status="down" />
        <MetricCard title="Conversion Rate" value="4.5%" change="1.3%" status="up" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Website Statistics</h3>
          <div className="text-sm text-gray-500">{statistics.length} sources</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Source</th>
                <th className="px-6 py-3">Visitors</th>
                <th className="px-6 py-3">Revenue</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {statistics.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{row.source}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.visitors}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.revenue}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                        row.status === "up"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      <Icon name={row.status} className="w-3 h-3" />
                      {row.statusText}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-gray-400 hover:text-gray-600">
                      <Icon name="moreVertical" className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Channel</h3>
          <div className="space-y-3">
            <RevenueBar label="Organic Search" value={45} amount="$10,500" />
            <RevenueBar label="Social Media" value={30} amount="$7,000" />
            <RevenueBar label="Direct" value={15} amount="$3,500" />
            <RevenueBar label="Referral" value={10} amount="$2,345" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Google</span>
              <span className="text-sm font-medium text-green-600">+$1,234</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">YouTube</span>
              <span className="text-sm font-medium text-green-600">+$1,098</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">TikTok</span>
              <span className="text-sm font-medium text-red-600">-$912</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Instagram</span>
              <span className="text-sm font-medium text-green-600">+$876</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  change,
  status,
}: {
  title: string;
  value: string;
  change: string;
  status: "up" | "down";
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <div className="flex items-center gap-1 mt-2">
        <Icon name={status} className={`w-4 h-4 ${status === "up" ? "text-green-500" : "text-red-500"}`} />
        <span className={`text-sm font-medium ${status === "up" ? "text-green-600" : "text-red-600"}`}>
          {change}
        </span>
      </div>
    </div>
  );
}

function RevenueBar({ label, value, amount }: { label: string; value: number; amount: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-sm font-medium text-gray-900">{amount}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
