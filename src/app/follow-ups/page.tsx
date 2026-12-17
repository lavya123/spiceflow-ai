
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type FollowUp = {
  id: string;
  enquiry_id: string;
  scheduled_at: string;
  notes: string | null;
  status: string;
  enquiries: {
    product_name: string;
    quantity: number;
    quantity_unit: string;
    customers: {
      full_name: string;
      company_name: string | null;
      email: string | null;
      phone: string;
    } | null;
  } | null;
};

type EnquiryOption = {
  id: string;
  product_name: string;
  customers: {
    full_name: string;
  } | null;
};

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [enquiryId, setEnquiryId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Calculate minimum date after the component mounts.
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    setMinDate(new Date().toISOString().slice(0, 16));
  }, []);

  async function loadData() {
    try {
      setError("");

      const [followResponse, enquiryResponse] = await Promise.all([
        fetch("/api/follow-ups"),
        fetch("/api/leads"),
      ]);

      const followResult = await followResponse.json();
      const enquiryResult = await enquiryResponse.json();

      if (!followResponse.ok || !followResult.success) {
        throw new Error(
          followResult.message || "Unable to load follow-ups."
        );
      }

      if (!enquiryResponse.ok || !enquiryResult.success) {
        throw new Error(
          enquiryResult.message || "Unable to load enquiries."
        );
      }

      setFollowUps(followResult.followUps || []);

      setEnquiries(
        (enquiryResult.leads || []).map((item: any) => ({
          id: item.id,
          product_name: item.product_name,
          customers: item.customers,
        }))
      );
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

  useEffect(() => {
    loadData();
  }, []);

  async function scheduleFollowUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/follow-ups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          enquiry_id: enquiryId,
          scheduled_at: new Date(scheduledAt).toISOString(),
          notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to schedule follow-up."
        );
      }

      setEnquiryId("");
      setScheduledAt("");
      setNotes("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      setError("");

      const response = await fetch(`/api/follow-ups/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update status."
        );
      }

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update status."
      );
    }
  }

  const pending = followUps.filter(
    (item) => item.status === "Pending"
  ).length;

  const completed = followUps.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelled = followUps.filter(
    (item) => item.status === "Cancelled"
  ).length;

  return (
    <main className="min-h-screen bg-gray-50 p-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Follow-up Management
        </h1>

        <p className="mt-2 text-gray-600">
          Schedule and track customer follow-ups.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">
            Total Follow-ups
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {followUps.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">
            Pending
          </p>
          <p className="mt-2 text-2xl font-bold text-yellow-600">
            {pending}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">
            Completed
          </p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {completed}
          </p>
        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Schedule Form */}
      <section className="mb-8 rounded-xl border bg-white p-6">

        <h2 className="mb-5 text-xl font-semibold text-gray-900">
          Schedule a Follow-up
        </h2>

        <form
          onSubmit={scheduleFollowUp}
          className="space-y-4"
        >

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Select Customer Enquiry
            </label>

            <select
              required
              value={enquiryId}
              onChange={(e) => setEnquiryId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
            >
              <option value="">
                Choose an enquiry
              </option>

              {enquiries.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.customers?.full_name || "Unknown Customer"}
                  {" - "}
                  {item.product_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Follow-up Date and Time
            </label>

            <input
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              min={minDate || undefined}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Notes
            </label>

            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Example: Call customer to discuss quotation..."
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "Scheduling..." : "Schedule Follow-up"}
          </button>

        </form>
      </section>

      {/* Follow-up Schedule */}
      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-gray-900">
            Follow-up Schedule
          </h2>

          <span className="text-sm text-gray-500">
            {cancelled} Cancelled
          </span>
        </div>

        {loading && (
          <p className="text-gray-600">
            Loading follow-ups...
          </p>
        )}

        {!loading && followUps.length === 0 && (
          <div className="rounded-xl border bg-white p-8 text-center">
            <p className="font-semibold text-gray-900">
              No follow-ups scheduled yet.
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Schedule your first customer follow-up above.
            </p>
          </div>
        )}

        <div className="space-y-4">

          {!loading && followUps.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >

              <div className="flex flex-wrap items-start justify-between gap-3">

                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {item.enquiries?.customers?.full_name ||
                      "Unknown Customer"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-600">
                    {item.enquiries?.product_name}
                    {" • "}
                    {item.enquiries?.quantity}
                    {" "}
                    {item.enquiries?.quantity_unit}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    item.status === "Completed"
                      ? "bg-green-100 text-green-700"
                      : item.status === "Cancelled"
                      ? "bg-gray-100 text-gray-600"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {item.status}
                </span>

              </div>

              <div className="mt-4 space-y-2 text-sm text-gray-700">

                <p>
                  <strong>Scheduled:</strong>{" "}
                  {new Date(item.scheduled_at).toLocaleString()}
                </p>

                <p>
                  <strong>Notes:</strong>{" "}
                  {item.notes || "No notes"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {item.enquiries?.customers?.email || "Not provided"}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {item.enquiries?.customers?.phone || "Not provided"}
                </p>

              </div>

              <div className="mt-4 flex flex-wrap gap-2">

                {item.status === "Pending" && (
                  <>
                    <button
                      onClick={() =>
                        updateStatus(item.id, "Completed")
                      }
                      className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                    >
                      Mark Completed
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(item.id, "Cancelled")
                      }
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {item.status === "Completed" && (
                  <span className="text-sm font-medium text-green-700">
                    Follow-up completed
                  </span>
                )}

                {item.status === "Cancelled" && (
                  <span className="text-sm font-medium text-gray-500">
                    Follow-up cancelled
                  </span>
                )}

              </div>

            </article>
          ))}

        </div>
      </section>

    </main>
  );
}
