
"use client";

import { useEffect, useState } from "react";

type Lead = {
  id: string;
  product_name: string;
  quantity: number;
  quantity_unit: string;
  message: string;
  created_at: string;

  customers: {
    full_name: string;
    company_name: string | null;
    email: string | null;
    phone: string;
    city: string | null;
    customer_type: string;
  } | null;

  lead_analysis: {
    lead_score: number;
    lead_category: string;
    buying_intent: string;
    urgency: string;
    reasoning: string;
    recommended_action: string;
  } | null;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    async function loadLeads() {
      try {
        const res = await fetch("/api/leads");
        const result = await res.json();

        if (!res.ok || !result.success) {
          throw new Error(result.message || "Unable to load leads.");
        }

        setLeads(result.leads || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadLeads();
  }, []);

  // Filter leads by category
  const filteredLeads = leads.filter((lead) => {
    const analysis = lead.lead_analysis;

    return (
      filter === "All" ||
      analysis?.lead_category === filter
    );
  });

  // Category badge styles
  function categoryStyle(category?: string) {
    switch (category) {
      case "Hot":
        return "bg-red-100 text-red-700";

      case "Warm":
        return "bg-yellow-100 text-yellow-700";

      case "Cold":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Lead Management
        </h1>

        <p className="mt-2 text-gray-600">
          View, filter and prioritize customer enquiries.
        </p>
      </div>

      {/* Lead Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Leads</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {leads.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Hot Leads</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {leads.filter(
              (lead) =>
                lead.lead_analysis?.lead_category === "Hot"
            ).length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Warm Leads</p>
          <p className="mt-2 text-2xl font-bold text-yellow-600">
            {leads.filter(
              (lead) =>
                lead.lead_analysis?.lead_category === "Warm"
            ).length}
          </p>
        </div>

      </div>

      {/* Category Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        {["All", "Hot", "Warm", "Cold"].map((category) => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
              filter === category
                ? "bg-gray-900 text-white"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-600">
          Loading leads...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredLeads.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            No leads found
          </h2>

          <p className="mt-2 text-gray-500">
            Submit a customer enquiry or select another filter.
          </p>
        </div>
      )}

      {/* Lead Cards */}
      <div className="space-y-5">

        {!loading &&
          !error &&
          filteredLeads.map((lead) => {
            const customer = lead.customers;
            const analysis = lead.lead_analysis;

            return (
              <article
                key={lead.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >

                {/* Customer Information */}
                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {customer?.full_name || "Unknown Customer"}
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                      {customer?.company_name ||
                        customer?.customer_type ||
                        "Customer"}

                      {customer?.city
                        ? ` • ${customer.city}`
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${categoryStyle(
                      analysis?.lead_category
                    )}`}
                  >
                    {analysis?.lead_category || "Not analysed"}
                  </span>

                </div>

                {/* Lead Details */}
                <div className="my-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Lead Score
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-900">
                      {analysis?.lead_score ?? "—"}
                      {analysis && "/100"}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Product
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {lead.product_name}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Quantity
                    </p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {lead.quantity} {lead.quantity_unit}
                    </p>
                  </div>

                </div>

                {/* Enquiry Message */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-900">
                    Customer Enquiry
                  </p>

                  <p className="mt-1 text-sm leading-6 text-gray-700">
                    {lead.message}
                  </p>
                </div>

                {/* Contact Details */}
                <div className="space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-600">

                  <p>
                    <strong className="text-gray-900">Email:</strong>{" "}
                    {customer?.email || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-gray-900">Phone:</strong>{" "}
                    {customer?.phone || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-gray-900">
                      Customer Type:
                    </strong>{" "}
                    {customer?.customer_type || "Not specified"}
                  </p>

                  {analysis && (
                    <>
                      <p>
                        <strong className="text-gray-900">
                          Buying Intent:
                        </strong>{" "}
                        {analysis.buying_intent}
                      </p>

                      <p>
                        <strong className="text-gray-900">
                          Urgency:
                        </strong>{" "}
                        {analysis.urgency}
                      </p>

                      <div className="mt-3 rounded-lg bg-blue-50 p-4">
                        <p className="font-semibold text-blue-900">
                          Recommended Action
                        </p>

                        <p className="mt-1 text-sm text-blue-800">
                          {analysis.recommended_action}
                        </p>
                      </div>
                    </>
                  )}

                </div>

                {/* Date */}
                <p className="mt-4 text-xs text-gray-400">
                  Submitted:{" "}
                  {new Date(lead.created_at).toLocaleString()}
                </p>

              </article>
            );
          })}

      </div>

    </main>
  );
}
