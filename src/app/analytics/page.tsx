
"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Users,
  MessageSquare,
  Flame,
  CalendarClock,
  RefreshCw,
  TrendingUp,
  Package,
} from "lucide-react";

type AnalyticsData = {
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
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/dashboard");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load analytics.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const totalLeads = data
    ? data.leadCounts.Hot +
      data.leadCounts.Warm +
      data.leadCounts.Cold
    : 0;

  function percentage(value: number) {
    return totalLeads > 0
      ? Math.round((value / totalLeads) * 100)
      : 0;
  }

  const stats = [
    {
      title: "Total Enquiries",
      value: data?.stats.totalEnquiries ?? 0,
      icon: MessageSquare,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Total Customers",
      value: data?.stats.totalCustomers ?? 0,
      icon: Users,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Hot Leads",
      value: data?.stats.hotLeads ?? 0,
      icon: Flame,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      title: "Pending Follow-ups",
      value: data?.stats.pendingFollowUps ?? 0,
      icon: CalendarClock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  const leadCategories = [
    {
      name: "Hot Leads",
      count: data?.leadCounts.Hot ?? 0,
      percent: percentage(data?.leadCounts.Hot ?? 0),
      color: "bg-red-500",
      dot: "bg-red-500",
    },
    {
      name: "Warm Leads",
      count: data?.leadCounts.Warm ?? 0,
      percent: percentage(data?.leadCounts.Warm ?? 0),
      color: "bg-amber-500",
      dot: "bg-amber-500",
    },
    {
      name: "Cold Leads",
      count: data?.leadCounts.Cold ?? 0,
      percent: percentage(data?.leadCounts.Cold ?? 0),
      color: "bg-slate-400",
      dot: "bg-slate-400",
    },
  ];

  const maxProductCount = Math.max(
    ...(data?.topProducts || []).map((product) => product.count),
    1
  );

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-emerald-700">
              BUSINESS INTELLIGENCE
            </p>
            <h1 className="text-3xl font-bold text-slate-900">
              Analytics
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Understand your spice business performance using live database data.
            </p>
          </div>

          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            Loading your business analytics...
          </div>
        ) : data ? (
          <>
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        {stat.title}
                      </p>
                      <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>

                    <p className="mt-2 flex items-center gap-1 text-xs text-emerald-700">
                      <TrendingUp size={14} />
                      Live database data
                    </p>
                  </div>
                );
              })}
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Lead Distribution
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Classification of analysed enquiries
                    </p>
                  </div>
                  <BarChart3 className="text-emerald-700" />
                </div>

                <div className="mb-7 flex justify-center">
                  <div
                    className="relative flex h-48 w-48 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(
                        #ef4444 0% ${percentage(data.leadCounts.Hot)}%,
                        #f59e0b ${percentage(data.leadCounts.Hot)}% ${percentage(data.leadCounts.Hot) + percentage(data.leadCounts.Warm)}%,
                        #94a3b8 ${percentage(data.leadCounts.Hot) + percentage(data.leadCounts.Warm)}% 100%
                      )`,
                    }}
                  >
                    <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-3xl font-bold text-slate-900">
                        {totalLeads}
                      </span>
                      <span className="text-xs text-slate-500">
                        Analysed leads
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  {leadCategories.map((lead) => (
                    <div key={lead.name}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <span className={`h-2.5 w-2.5 rounded-full ${lead.dot}`} />
                          {lead.name}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {lead.count} ({lead.percent}%)
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${lead.color}`}
                          style={{ width: `${lead.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Top Products
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Products receiving the most enquiries
                    </p>
                  </div>
                  <Package className="text-emerald-700" />
                </div>

                {data.topProducts.length > 0 ? (
                  <div className="space-y-6">
                    {data.topProducts.map((product, index) => (
                      <div key={product.name}>
                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-700">
                            {product.name}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {product.count} enquiries
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              [
                                "bg-amber-500",
                                "bg-red-500",
                                "bg-emerald-600",
                                "bg-orange-500",
                                "bg-yellow-700",
                              ][index % 5]
                            }`}
                            style={{
                              width: `${(product.count / maxProductCount) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-10 text-center text-sm text-slate-400">
                    No product enquiry data available.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Business Performance Summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current records from your Supabase database
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-emerald-50 p-5">
                  <p className="text-sm text-emerald-800">
                    Enquiries per customer
                  </p>
                  <p className="mt-2 text-2xl font-bold text-emerald-900">
                    {data.stats.totalCustomers > 0
                      ? (data.stats.totalEnquiries / data.stats.totalCustomers).toFixed(2)
                      : "0"}
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-5">
                  <p className="text-sm text-red-800">
                    Hot lead share
                  </p>
                  <p className="mt-2 text-2xl font-bold text-red-900">
                    {totalLeads > 0
                      ? `${Math.round((data.leadCounts.Hot / totalLeads) * 100)}%`
                      : "0%"}
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-5">
                  <p className="text-sm text-amber-800">
                    Pending follow-ups
                  </p>
                  <p className="mt-2 text-2xl font-bold text-amber-900">
                    {data.stats.pendingFollowUps}
                  </p>
                </div>
              </div>
            </section>

            <p className="text-center text-xs text-slate-400">
              SpiceFlow AI · Analytics based on currently stored business records.
              Lead distribution includes analysed enquiries only.
            </p>
          </>
        ) : null}
      </div>
    </main>
  );
}
