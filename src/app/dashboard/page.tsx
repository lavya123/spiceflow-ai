"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquareText,
  BrainCircuit,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingBag,
  Clock3,
  MoreHorizontal,
  TrendingUp,
  Mail,
  Search,
  Filter,
  Users,
} from "lucide-react";

type Lead = "Hot" | "Warm" | "Cold";

type DashboardData = {
  success: boolean;
  stats: {
    totalEnquiries: number;
    totalCustomers: number;
    pendingFollowUps: number;
    hotLeads: number;
  };
  leadCounts: {
    Hot: number;
    Warm: number;
    Cold: number;
  };
  topProducts: {
    name: string;
    count: number;
  }[];
  recentEnquiries: {
    id: string;
    product_name: string;
    quantity: number;
    quantity_unit: string;
    created_at: string;
    customers: {
      full_name: string;
      company_name: string | null;
      email: string | null;
    } | null;
    lead_analysis:
      | {
          lead_category: string;
          lead_score: number;
        }
      | {
          lead_category: string;
          lead_score: number;
        }[]
      | null;
  }[];
  recentActivities: {
    id: string;
    type: string;
    title: string;
    detail: string;
    status: string;
    created_at: string;
  }[];
};

function LeadBadge({ lead }: { lead: Lead }) {
  const styles = {
    Hot: "bg-red-50 text-red-700 ring-red-200",
    Warm: "bg-amber-50 text-amber-700 ring-amber-200",
    Cold: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[lead]}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {lead}
    </span>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  positive = true,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  positive?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        {positive ? (
          <ArrowUpRight size={14} className="text-emerald-600" />
        ) : (
          <ArrowDownRight size={14} className="text-red-600" />
        )}
        <span className="font-semibold text-emerald-700">Live</span>
        <span className="text-slate-400">from database</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();

  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  useEffect(() => {
    async function loadDashboard() {
      try {
        setDashboardLoading(true);
        setDashboardError("");

        const response = await fetch("/api/dashboard");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load dashboard data."
          );
        }

        setDashboardData(result);
      } catch (error) {
        console.error("Dashboard loading error:", error);
        setDashboardError("Unable to load dashboard data. Please refresh.");
      } finally {
        setDashboardLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const recentEnquiries = (dashboardData?.recentEnquiries || [])
    .map((item) => {
      const customerName =
        item.customers?.full_name || "Unknown Customer";

      const analysis = Array.isArray(item.lead_analysis)
        ? item.lead_analysis[0]
        : item.lead_analysis;

      const leadCategory = analysis?.lead_category || "Cold";

      return {
        id: item.id,
        name: customerName,
        initials: customerName
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        email: item.customers?.email || "No email",
        product: item.product_name || "Other",
        quantity: `${item.quantity} ${item.quantity_unit}`,
        date: new Date(item.created_at).toLocaleDateString(),
        lead: leadCategory as Lead,
        score: analysis?.lead_score ?? 0,
      };
    })
    .filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.product.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.lead === filter;

      return matchesSearch && matchesFilter;
    });

  const hotCount = dashboardData?.leadCounts.Hot ?? 0;
  const warmCount = dashboardData?.leadCounts.Warm ?? 0;
  const coldCount = dashboardData?.leadCounts.Cold ?? 0;

  const totalLeads = hotCount + warmCount + coldCount;

  const hotPercent = totalLeads ? (hotCount / totalLeads) * 100 : 0;
  const warmPercent = totalLeads ? (warmCount / totalLeads) * 100 : 0;
  const coldPercent = totalLeads ? (coldCount / totalLeads) * 100 : 0;

  const warmEnd = hotPercent + warmPercent;

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <p className="text-xs font-semibold text-emerald-700">
              BUSINESS OVERVIEW
            </p>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Good morning, Admin
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what&apos;s happening with your spice business today.
          </p>
        </div>

        <button
          onClick={() => router.push("/new-enquiry")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#145c40] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#104a33]"
        >
          <Plus size={17} />
          Add New Enquiry
        </button>
      </section>

      {dashboardError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {dashboardError}
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Enquiries"
          value={
            dashboardLoading
              ? "..."
              : String(dashboardData?.stats.totalEnquiries ?? 0)
          }
          icon={MessageSquareText}
        />

        <StatCard
          title="Hot Leads"
          value={
            dashboardLoading
              ? "..."
              : String(dashboardData?.stats.hotLeads ?? 0)
          }
          icon={TrendingUp}
        />

        <StatCard
          title="Total Customers"
          value={
            dashboardLoading
              ? "..."
              : String(dashboardData?.stats.totalCustomers ?? 0)
          }
          icon={Users}
        />

        <StatCard
          title="Pending Follow-ups"
          value={
            dashboardLoading
              ? "..."
              : String(dashboardData?.stats.pendingFollowUps ?? 0)
          }
          icon={Clock3}
          positive={false}
        />
      </section>

      {/* Lead overview and product demand */}
      <section className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Lead overview</h3>
              <p className="mt-1 text-xs text-slate-400">
                Distribution of customer enquiries
              </p>
            </div>
            <span className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
              All time
            </span>
          </div>

          <div className="mt-8 grid items-center gap-7 sm:grid-cols-2">
            <div className="flex justify-center">
              <div
                className="relative flex h-44 w-44 items-center justify-center rounded-full"
                style={{
                  background:
                    totalLeads > 0
                      ? `conic-gradient(
                          #dc5555 0% ${hotPercent}%,
                          #e9ae45 ${hotPercent}% ${warmEnd}%,
                          #94a3b8 ${warmEnd}% 100%
                        )`
                      : "#e2e8f0",
                }}
              >
                <div className="flex h-[132px] w-[132px] flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-3xl font-bold text-slate-900">
                    {totalLeads}
                  </span>
                  <span className="mt-1 text-[10px] text-slate-400">
                    Analysed leads
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              {[
                {
                  name: "Hot Leads",
                  count: hotCount,
                  percent: hotPercent,
                  color: "bg-red-400",
                },
                {
                  name: "Warm Leads",
                  count: warmCount,
                  percent: warmPercent,
                  color: "bg-amber-400",
                },
                {
                  name: "Cold Leads",
                  count: coldCount,
                  percent: coldPercent,
                  color: "bg-slate-400",
                },
              ].map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                      />
                      <span className="text-xs font-medium text-slate-600">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-800">
                      {item.count}
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product demand */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Top products</h3>
              <p className="mt-1 text-xs text-slate-400">
                Most enquired spice products
              </p>
            </div>
            <ShoppingBag size={19} className="text-emerald-700" />
          </div>

          <div className="mt-7 space-y-5">
            {(dashboardData?.topProducts || []).map(
              (product, index) => {
                const maxCount = Math.max(
                  ...(dashboardData?.topProducts || []).map(
                    (item) => item.count
                  ),
                  1
                );

                const colors = [
                  "bg-amber-500",
                  "bg-red-500",
                  "bg-emerald-600",
                  "bg-orange-500",
                  "bg-yellow-700",
                ];

                return (
                  <div key={product.name}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-600">
                        {product.name}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {product.count} enquiries
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${colors[index % colors.length]}`}
                        style={{
                          width: `${(product.count / maxCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              }
            )}

            {!dashboardLoading &&
              (dashboardData?.topProducts || []).length === 0 && (
                <p className="text-sm text-slate-400">
                  No product enquiries available yet.
                </p>
              )}
          </div>
        </div>
      </section>

      {/* Recent enquiries */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h3 className="font-bold text-slate-900">
              Recent enquiries
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Latest customer enquiries and lead classification
            </p>
          </div>

          <button
            onClick={() => router.push("/new-enquiry")}
            className="text-left text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Add an enquiry →
          </button>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers or products..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter size={15} className="text-slate-400" />
            {["All", "Hot", "Warm", "Cold"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                  filter === item
                    ? "bg-[#145c40] text-white"
                    : "border border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Customer",
                  "Product",
                  "Quantity",
                  "Date",
                  "Lead status",
                  "Lead score",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentEnquiries.map((item) => (
                <tr
                  key={item.id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf3ed] text-[11px] font-bold text-[#145c40]">
                        {item.initials}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          {item.name}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {item.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-600">
                    {item.product}
                  </td>

                  <td className="px-5 py-4 text-xs font-medium text-slate-700">
                    {item.quantity}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-500">
                    {item.date}
                  </td>

                  <td className="px-5 py-4">
                    <LeadBadge lead={item.lead} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {item.score}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        /100
                      </span>
                    </div>
                  </td>
                </tr>
              ))}

              {recentEnquiries.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-400"
                  >
                    {dashboardLoading
                      ? "Loading enquiries..."
                      : "No matching enquiries found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-[11px] text-slate-400">
            Showing {recentEnquiries.length} of{" "}
            {dashboardData?.stats.totalEnquiries ?? 0} enquiries
          </p>
        </div>
      </section>

      {/* Recent activity */}
      <section className="grid grid-cols-1 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Recent activity
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Latest activity in your workspace
              </p>
            </div>
            <MoreHorizontal size={19} className="text-slate-400" />
          </div>

          <div className="mt-6 space-y-6">
            {(dashboardData?.recentActivities || []).map((activity) => {
              const Icon =
                activity.type === "enquiry"
                  ? MessageSquareText
                  : activity.type === "lead"
                    ? BrainCircuit
                    : Mail;

              const color =
                activity.type === "enquiry"
                  ? "bg-emerald-100 text-emerald-700"
                  : activity.type === "lead"
                    ? "bg-violet-100 text-violet-700"
                    : activity.status === "Failed"
                      ? "bg-red-100 text-red-700"
                      : "bg-blue-100 text-blue-700";

              return (
                <div key={activity.id} className="flex gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800">
                      {activity.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {activity.detail}
                    </p>
                  </div>

                  <span className="shrink-0 text-[10px] text-slate-400">
                    {new Date(activity.created_at).toLocaleString()}
                  </span>
                </div>
              );
            })}

            {!dashboardLoading &&
              (dashboardData?.recentActivities || []).length === 0 && (
                <p className="text-sm text-slate-400">
                  No recent activity yet.
                </p>
              )}

            {dashboardLoading && (
              <p className="text-sm text-slate-400">
                Loading recent activity...
              </p>
            )}
          </div>
        </div>

      </section>

      {/* Footer removed for a cleaner dashboard */}
    </div>
  );
}
