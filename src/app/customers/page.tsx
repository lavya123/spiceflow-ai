
"use client";

import { useEffect, useMemo, useState } from "react";

type Enquiry = {
  id: string;
  product_name: string;
  quantity: number;
  quantity_unit: string;
  message: string;
  status: string;
  created_at: string;
  lead_analysis: {
    lead_score: number;
    lead_category: string;
  } | null;
};

type Customer = {
  id: string;
  full_name: string;
  company_name: string | null;
  email: string | null;
  phone: string;
  city: string | null;
  state: string | null;
  customer_type: string;
  created_at: string;
  enquiries: Enquiry[];
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  useEffect(() => {
    async function loadCustomers() {
      try {
        const response = await fetch("/api/customers");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load customers."
          );
        }

        setCustomers(result.customers || []);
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

    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return customers;

    return customers.filter((customer) =>
      [
        customer.full_name,
        customer.company_name,
        customer.email,
        customer.phone,
        customer.city,
        customer.customer_type,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(term)
        )
    );
  }, [customers, search]);

  const totalEnquiries = customers.reduce(
    (total, customer) => total + (customer.enquiries?.length || 0),
    0
  );

  function getLeadCategory(customer: Customer) {
    const enquiries = customer.enquiries || [];

    const categories = enquiries
      .map((item) => item.lead_analysis?.lead_category)
      .filter(Boolean);

    if (categories.includes("Hot")) return "Hot";
    if (categories.includes("Warm")) return "Warm";
    if (categories.includes("Cold")) return "Cold";

    return "Not analysed";
  }

  function categoryStyle(category: string) {
    if (category === "Hot") return "bg-red-100 text-red-700";
    if (category === "Warm") return "bg-yellow-100 text-yellow-700";
    if (category === "Cold") return "bg-blue-100 text-blue-700";

    return "bg-gray-100 text-gray-700";
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Customer Management
        </h1>

        <p className="mt-2 text-gray-600">
          Manage customer profiles and view their enquiry history.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Customers</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {customers.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Enquiries</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {totalEnquiries}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Customers with Hot Leads</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {
              customers.filter(
                (customer) => getLeadCategory(customer) === "Hot"
              ).length
            }
          </p>
        </div>

      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, company, email, phone or city..."
          className="w-full rounded-xl border border-gray-300 bg-white p-4 text-gray-900 outline-none focus:border-blue-500"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="text-gray-600">Loading customers...</p>
      )}

      {/* Empty */}
      {!loading && !error && filteredCustomers.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="font-semibold text-gray-900">
            No customers found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Try another search or submit a new enquiry.
          </p>
        </div>
      )}

      {/* Customer Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {!loading &&
          filteredCustomers.map((customer) => {
            const category = getLeadCategory(customer);

            return (
              <article
                key={customer.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >

                <div className="flex flex-wrap items-start justify-between gap-3">

                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {customer.full_name}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {customer.company_name || "Individual Customer"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${categoryStyle(
                      category
                    )}`}
                  >
                    {category}
                  </span>

                </div>

                <div className="mt-5 space-y-2 text-sm text-gray-700">

                  <p>
                    <strong>Customer Type:</strong>{" "}
                    {customer.customer_type}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {customer.email || "Not provided"}
                  </p>

                  <p>
                    <strong>Phone:</strong> {customer.phone}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {[customer.city, customer.state]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </p>

                  <p>
                    <strong>Total Enquiries:</strong>{" "}
                    {customer.enquiries?.length || 0}
                  </p>

                </div>

                <div className="mt-5 border-t pt-4">
                  <button
                    onClick={() => setSelectedCustomer(customer)}
                    className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                  >
                    View Customer Details
                  </button>
                </div>

              </article>
            );
          })}

      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedCustomer.full_name}
                </h2>

                <p className="mt-1 text-gray-500">
                  {selectedCustomer.company_name || "Customer Profile"}
                </p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg border px-3 py-2 text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <div className="my-6 space-y-2 text-sm text-gray-700">
              <p><strong>Email:</strong> {selectedCustomer.email || "Not provided"}</p>
              <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
              <p><strong>Type:</strong> {selectedCustomer.customer_type}</p>
              <p>
                <strong>Location:</strong>{" "}
                {[selectedCustomer.city, selectedCustomer.state]
                  .filter(Boolean)
                  .join(", ") || "Not provided"}
              </p>
            </div>

            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              Enquiry History
            </h3>

            {(!selectedCustomer.enquiries ||
              selectedCustomer.enquiries.length === 0) && (
              <p className="text-sm text-gray-500">
                No enquiries recorded.
              </p>
            )}

            <div className="space-y-3">
              {selectedCustomer.enquiries?.map((enquiry) => (
                <div
                  key={enquiry.id}
                  className="rounded-lg border bg-gray-50 p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-semibold text-gray-900">
                      {enquiry.product_name}
                    </p>

                    <span className="text-sm font-medium text-blue-700">
                      {enquiry.lead_analysis?.lead_category ||
                        "Not analysed"}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    Quantity: {enquiry.quantity} {enquiry.quantity_unit}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    Score: {enquiry.lead_analysis?.lead_score ?? "—"}
                  </p>

                  <p className="mt-2 text-sm text-gray-700">
                    {enquiry.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {new Date(enquiry.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </main>
  );
}
