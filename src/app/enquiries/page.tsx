
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  MessageSquareText,
  Users,
  Flame,
  Filter,
  CalendarDays,
  Package,
  Mail,
  Phone,
  Building2,
  MapPin,
  Clock,
} from "lucide-react";

type Customer = {
  full_name?: string;
  company_name?: string | null;
  email?: string | null;
  phone?: string | null;
  city?: string | null;
  customer_type?: string | null;
};

type Analysis = {
  lead_score?: number;
  lead_category?: string;
  buying_intent?: string | null;
  urgency?: string | null;
  reasoning?: string | null;
  recommended_action?: string | null;
};

type Enquiry = {
  id: string;
  product_name?: string;
  quantity?: number;
  quantity_unit?: string;
  message?: string | null;
  created_at?: string;
  customers?: Customer | Customer[] | null;
  lead_analysis?: Analysis | Analysis[] | null;
};

function getCustomer(enquiry: Enquiry): Customer {
  return Array.isArray(enquiry.customers)
    ? enquiry.customers[0] || {}
    : enquiry.customers || {};
}

function getAnalysis(enquiry: Enquiry): Analysis {
  return Array.isArray(enquiry.lead_analysis)
    ? enquiry.lead_analysis[0] || {}
    : enquiry.lead_analysis || {};
}

function LeadBadge({ category }: { category: string }) {
  const style =
    category === "Hot"
      ? "bg-red-50 text-red-700 border-red-200"
      : category === "Warm"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${style}`}>
      {category || "Unclassified"}
    </span>
  );
}

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Enquiry | null>(null);

  async function loadEnquiries() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/leads");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load enquiries.");
      }

      setEnquiries(result.leads || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load enquiries."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnquiries();
  }, []);

  const counts = useMemo(() => {
    return {
      total: enquiries.length,
      hot: enquiries.filter(
        (item) => getAnalysis(item).lead_category === "Hot"
      ).length,
      warm: enquiries.filter(
        (item) => getAnalysis(item).lead_category === "Warm"
      ).length,
      cold: enquiries.filter(
        (item) => getAnalysis(item).lead_category === "Cold"
      ).length,
    };
  }, [enquiries]);

  const filtered = useMemo(() => {
    return enquiries.filter((item) => {
      const customer = getCustomer(item);
      const analysis = getAnalysis(item);

      const searchText = [
        customer.full_name,
        customer.company_name,
        customer.email,
        customer.phone,
        item.product_name,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || analysis.lead_category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [enquiries, search, filter]);

  function formatDate(value?: string) {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              WORKSPACE / CUSTOMER MANAGEMENT
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              Customer Enquiries
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View and manage customer enquiries and their lead classifications.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadEnquiries}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={() => window.location.href = "/new-enquiry"}
              className="rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              + Add New Enquiry
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Enquiries",
              value: counts.total,
              icon: MessageSquareText,
              color: "bg-blue-50 text-blue-700",
            },
            {
              label: "Hot Leads",
              value: counts.hot,
              icon: Flame,
              color: "bg-red-50 text-red-700",
            },
            {
              label: "Warm Leads",
              value: counts.warm,
              icon: Users,
              color: "bg-amber-50 text-amber-700",
            },
            {
              label: "Cold Leads",
              value: counts.cold,
              icon: Filter,
              color: "bg-slate-100 text-slate-700",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <div className={`rounded-lg p-3 ${stat.color}`}>
                    <Icon size={20} />
                  </div>
                </div>

                <h2 className="mt-3 text-3xl font-bold text-slate-900">
                  {loading ? "..." : stat.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Search and filters */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, company, email or product..."
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {["All", "Hot", "Warm", "Cold"].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                    filter === item
                      ? "bg-emerald-800 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Enquiry table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-900">
              All Enquiries
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {filtered.length} matching records
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "Customer",
                    "Product",
                    "Quantity",
                    "Lead Category",
                    "Lead Score",
                    "Date",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const customer = getCustomer(item);
                  const analysis = getAnalysis(item);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {customer.full_name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {customer.company_name || customer.email || "No company"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-700">
                        {item.product_name || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-700">
                        {item.quantity ?? "—"} {item.quantity_unit || ""}
                      </td>

                      <td className="px-5 py-4">
                        <LeadBadge category={analysis.lead_category || "Unclassified"} />
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-bold text-slate-800">
                          {analysis.lead_score ?? "—"}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          /100
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(item.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(item)}
                          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {!loading && filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-sm text-slate-400"
                    >
                      No enquiries found.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-sm text-slate-400"
                    >
                      Loading customer enquiries...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Enquiry detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const customer = getCustomer(selected);
              const analysis = getAnalysis(selected);

              return (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 p-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Enquiry Details
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Customer and lead information
                      </p>
                    </div>

                    <button
                      onClick={() => setSelected(null)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                      aria-label="Close details"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-6 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-bold text-slate-900">
                        {customer.full_name || "Unknown Customer"}
                      </h3>

                      <LeadBadge category={analysis.lead_category || "Unclassified"} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        {
                          icon: Building2,
                          label: "Company",
                          value: customer.company_name,
                        },
                        {
                          icon: Mail,
                          label: "Email",
                          value: customer.email,
                        },
                        {
                          icon: Phone,
                          label: "Phone",
                          value: customer.phone,
                        },
                        {
                          icon: MapPin,
                          label: "City",
                          value: customer.city,
                        },
                        {
                          icon: Package,
                          label: "Product",
                          value: selected.product_name,
                        },
                        {
                          icon: Clock,
                          label: "Quantity",
                          value: `${selected.quantity ?? "—"} ${selected.quantity_unit || ""}`,
                        },
                        {
                          icon: CalendarDays,
                          label: "Created",
                          value: formatDate(selected.created_at),
                        },
                      ].map((detail) => {
                        const Icon = detail.icon;

                        return (
                          <div
                            key={detail.label}
                            className="rounded-xl bg-slate-50 p-4"
                          >
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <Icon size={15} />
                              {detail.label}
                            </div>
                            <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                              {detail.value || "Not provided"}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
                      <h3 className="font-bold text-slate-900">
                        Lead Analysis
                      </h3>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <LeadBadge category={analysis.lead_category || "Unclassified"} />

                        <p className="text-lg font-bold text-emerald-800">
                          {analysis.lead_score ?? "—"}/100
                        </p>
                      </div>

                      {[
                        ["Buying Intent", analysis.buying_intent],
                        ["Urgency", analysis.urgency],
                        ["Reasoning", analysis.reasoning],
                        ["Recommended Action", analysis.recommended_action],
                      ].map(([label, value]) => (
                        <div key={label} className="mt-4">
                          <p className="text-xs font-semibold text-slate-500">
                            {label}
                          </p>
                          <p className="mt-1 text-sm text-slate-800">
                            {value || "Not available"}
                          </p>
                        </div>
                      ))}
                    </div>

                    {selected.message && (
                      <div>
                        <h3 className="mb-2 font-bold text-slate-900">
                          Customer Message
                        </h3>
                        <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                          {selected.message}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 p-5 text-right">
                    <button
                      onClick={() => setSelected(null)}
                      className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
                    >
                      Close
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </main>
  );
}
