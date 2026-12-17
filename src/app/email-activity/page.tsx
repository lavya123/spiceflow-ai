
"use client";

import { useEffect, useMemo, useState } from "react";

type EmailActivity = {
  id: string;
  response_id: string | null;
  recipient: string;
  subject: string | null;
  provider: string;
  email_type: string;
  status: string;
  provider_email_id: string | null;
  error_message: string | null;
  created_at: string;
};

export default function EmailActivityPage() {
  const [activities, setActivities] = useState<EmailActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    async function loadActivities() {
      try {
        const response = await fetch("/api/email-activity");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load email activity.");
        }

        setActivities(result.activities || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadActivities();
  }, []);

  const acceptedCount = activities.filter(
    (item) => item.status === "Accepted"
  ).length;

  const failedCount = activities.filter(
    (item) => item.status === "Failed"
  ).length;

  const filteredActivities = useMemo(() => {
    const term = search.toLowerCase().trim();

    return activities.filter((item) => {
      const matchesSearch =
        !term ||
        [
          item.recipient,
          item.subject,
          item.provider,
          item.email_type,
          item.status,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));

      const matchesFilter = filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [activities, search, filter]);

  function statusStyle(status: string) {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700";
      case "Failed":
        return "bg-red-100 text-red-700";
      case "Delivered":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Email Activity
        </h1>
        <p className="mt-2 text-gray-600">
          Monitor email attempts and their recorded statuses in SpiceFlow AI.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Email Attempts</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {activities.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Accepted by Provider</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {acceptedCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Failed Attempts</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {failedCount}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search recipient, subject or provider..."
          className="flex-1 rounded-xl border bg-white p-4 text-gray-900 outline-none focus:border-blue-500"
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 text-gray-900"
        >
          <option value="All">All statuses</option>
          <option value="Accepted">Accepted</option>
          <option value="Failed">Failed</option>
          <option value="Pending">Pending</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <p className="text-gray-600">Loading email activity...</p>
      )}

      {!loading && !error && filteredActivities.length === 0 && (
        <div className="rounded-xl border bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-900">
            No email activity found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Test email attempts will appear here.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {!loading &&
          filteredActivities.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {item.subject || "No subject"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {item.recipient}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${statusStyle(item.status)}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Provider</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {item.provider}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Email Type</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {item.email_type}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Date & Time</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2 break-all text-sm text-gray-600">
                <p>
                  <strong>Response ID:</strong>{" "}
                  {item.response_id || "Not linked"}
                </p>

                <p>
                  <strong>Provider Email ID:</strong>{" "}
                  {item.provider_email_id || "Not available"}
                </p>

                {item.error_message && (
                  <p className="text-red-600">
                    <strong>Error:</strong> {item.error_message}
                  </p>
                )}
              </div>
            </article>
          ))}
      </div>
    </main>
  );
}
