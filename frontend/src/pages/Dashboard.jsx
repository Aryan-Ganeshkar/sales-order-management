import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  ShoppingCart,
  IndianRupee,
  Users,
  Package,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { fetchDashboardSummary } from "../services/resourceService";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { formatCurrency } from "../utils/format";

const CARD_CONFIG = [
  { key: "totalOrders", label: "Total Orders", format: (v) => v, icon: ShoppingCart, accent: "bg-indigo-50 text-indigo-600" },
  { key: "totalRevenue", label: "Total Revenue", format: formatCurrency, icon: IndianRupee, accent: "bg-emerald-50 text-emerald-600" },
  { key: "totalCustomers", label: "Total Customers", format: (v) => v, icon: Users, accent: "bg-sky-50 text-sky-600" },
  { key: "totalProducts", label: "Total Products", format: (v) => v, icon: Package, accent: "bg-amber-50 text-amber-600" },
  { key: "pendingOrders", label: "Pending Orders", format: (v) => v, icon: Clock, accent: "bg-orange-50 text-orange-600" },
  { key: "completedOrders", label: "Completed Orders", format: (v) => v, icon: CheckCircle2, accent: "bg-green-50 text-green-600" },
];

const STATUS_COLORS = {
  Pending: "#f59e0b",
  Processing: "#3b82f6",
  Completed: "#22c55e",
  Cancelled: "#ef4444",
};

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  const chartData = summary.statusBreakdown.map((s) => ({
    status: s.status,
    count: s.count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-sm text-gray-500">Overview of your sales performance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {CARD_CONFIG.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.key}
              className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${card.accent}`}>
                <Icon className="w-5 h-5" strokeWidth={2.2} />
              </div>
              <p className="text-xs text-gray-400 font-medium">{card.label}</p>
              <p className="text-xl font-bold text-gray-800 mt-1 truncate">
                {card.format(summary[card.key])}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Orders by Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="status" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 13 }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#4f46e5"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="status"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#4f46e5"} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 13 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
