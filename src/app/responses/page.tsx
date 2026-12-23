"use client";

import { useEffect, useMemo, useState } from "react";

type Customer = {
  full_name: string;
  company_name: string | null;
  email: string | null;
  phone: string;
};

type LeadAnalysis = {
  lead_category: string;
  lead_score: number;
};

type Enquiry = {
  id: string;
  product_name: string;
  quantity: number;
  quantity_unit: string;
  customers: Customer | null;
  lead_analysis: LeadAnalysis | null;
};

type ResponseRecord = {
  id: string;
  enquiry_id: string;
  channel: string;
  recipient: string | null;
  subject: string | null;
  message: string;
  status: string;
  sent_at: string | null;
  created_at: string;
  enquiries: Enquiry | null;
};

export default function ResponsesPage() {
  const [responses, setResponses] = useState<ResponseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ResponseRecord | null>(null);
  const [sendingId, setSendingId] = useState("");
  const [testMessage, setTestMessage] = useState("");

  useEffect(() => {
    async function loadResponses() {
      try {
        const response = await fetch("/api/responses");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load responses.");
        }

        setResponses(result.responses || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadResponses();
  }, []);


  async function sendTestEmail(item: ResponseRecord) {
    if (sendingId) return;

    const confirmed = window.confirm(
      "Send a Gmail test email to your admin email address? The customer will not receive this email."
    );

    if (!confirmed) return;

    setSendingId(item.id);
    setTestMessage("");

    try {
      const response = await fetch("/api/responses/send-gmail-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          responseId: item.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send Gmail test email.");
      }

      setTestMessage(
        `Gmail test email accepted. Check your admin inbox (${result.test_recipient}). The customer draft remains unchanged.`
      );
    } catch (err) {
      setTestMessage(
        err instanceof Error ? err.message : "Gmail test email failed."
      );
    } finally {
      setSendingId("");
    }
  }


  async function sendCustomerEmail(item: ResponseRecord) {
    if (sendingId) return;

    const recipient = (
      item.recipient || item.enquiries?.customers?.email || ""
    ).trim();

    if (!recipient) {
      setTestMessage("No customer email address is available.");
      return;
    }

    const confirmed = window.confirm(
      `Send this response to the customer at ${recipient}?`
    );

    if (!confirmed) return;

    setSendingId(item.id);
    setTestMessage("");

    try {
      const response = await fetch(
        "/api/responses/send-gmail-customer",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ responseId: item.id }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send customer email.");
      }

      const updated = {
        ...item,
        status: "Sent",
        sent_at: new Date().toISOString(),
      };

      setResponses((previous) =>
        previous.map((response) =>
          response.id === item.id ? updated : response
        )
      );

      setSelected((previous) =>
        previous?.id === item.id ? updated : previous
      );

      setTestMessage(`Email accepted by Gmail for ${result.recipient}.`);
    } catch (err) {
      setTestMessage(
        err instanceof Error ? err.message : "Customer email failed."
      );
    } finally {
      setSendingId("");
    }
  }


  const filteredResponses = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return responses;

    return responses.filter((item) => {
      const customer = item.enquiries?.customers;

      return [
        customer?.full_name,
        customer?.company_name,
        item.recipient,
        item.subject,
        item.enquiries?.product_name,
        item.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [responses, search]);

  const draftCount = responses.filter(
    (item) => item.status === "Draft"
  ).length;

  const pendingCount = responses.filter(
    (item) => item.status === "Pending"
  ).length;

  const sentCount = responses.filter(
    (item) => item.status === "Sent"
  ).length;

  function statusStyle(status: string) {
    switch (status) {
      case "Sent":
        return "bg-green-100 text-green-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Automated Responses
        </h1>
        <p className="mt-2 text-gray-600">
          Review personalized customer response drafts generated by SpiceFlow AI.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Responses</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {responses.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Draft Responses</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {draftCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Sent Responses</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {sentCount}
          </p>
        </div>
      </div>

      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer, email, product or subject..."
          className="w-full rounded-xl border bg-white p-4 text-gray-900 outline-none focus:border-blue-500"
        />
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {testMessage && (
        <div className="mb-5 rounded-lg border bg-white p-4 text-sm text-gray-700">
          {testMessage}
        </div>
      )}

      {loading && (
        <p className="text-gray-600">Loading automated responses...</p>
      )}

      {!loading && !error && filteredResponses.length === 0 && (
        <div className="rounded-xl border bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-900">
            No responses found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Submit a customer enquiry to generate a response draft.
          </p>
        </div>
      )}

      <div className="space-y-5">
        {!loading &&
          filteredResponses.map((item) => {
            const enquiry = item.enquiries;
            const customer = enquiry?.customers;
            const canTestSend =
              item.status === "Draft" && item.channel === "Email";

            return (
              <article
                key={item.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {customer?.full_name || "Unknown Customer"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {customer?.company_name || "Individual Customer"}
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
                    <p className="text-xs text-gray-500">Lead Category</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {enquiry?.lead_analysis?.lead_category || "Not analysed"}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">Product</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {enquiry?.product_name || "Not available"}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">Quantity</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {enquiry
                        ? `${enquiry.quantity} ${enquiry.quantity_unit}`
                        : "Not available"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <p>
                    <strong>Email:</strong>{" "}
                    {item.recipient || customer?.email || "Not provided"}
                  </p>
                  <p>
                    <strong>Channel:</strong> {item.channel}
                  </p>
                  <p>
                    <strong>Subject:</strong> {item.subject || "No subject"}
                  </p>
                  <p>
                    <strong>Created:</strong>{" "}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-3 border-t pt-4">
                  <button
                    onClick={() => setSelected(item)}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
                  >
                    Preview Response
                  </button>

                  {canTestSend && (
                    <button
                      onClick={() => sendTestEmail(item)}
                      disabled={sendingId !== ""}
                      className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sendingId === item.id
                        ? "Sending Test..."
                        : "Send Test Email"}
                    </button>
                  )}
                  {canTestSend && (
                    <button
                      onClick={() => sendCustomerEmail(item)}
                      disabled={
                        sendingId !== "" ||
                        !(item.recipient || customer?.email)
                      }
                      className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sendingId === item.id
                        ? "Sending to Customer..."
                        : "Send to Customer"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Response Preview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selected.enquiries?.customers?.full_name || "Customer"}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg border px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Recipient
                </p>
                <p className="mt-1 text-gray-900">
                  {selected.recipient || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Subject
                </p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selected.subject || "No subject"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Message
                </p>
                <div className="mt-2 whitespace-pre-wrap rounded-lg border bg-gray-50 p-5 text-sm leading-7 text-gray-800">
                  {selected.message}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-sm">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                  {selected.channel}
                </span>
                <span
                  className={`rounded-full px-3 py-1 ${statusStyle(selected.status)}`}
                >
                  {selected.status}
                </span>
              </div>

              <p className="text-xs text-gray-400">
                {selected.status === "Sent"
                  ? "This response has been sent to the customer successfully."
                  : selected.status === "Failed"
                    ? "Email sending failed. Check Email Activity for details."
                    : "This is a saved draft. It has not been sent to the customer."}
              </p>

              {selected.status === "Draft" &&
                selected.channel === "Email" && (
                  <button
                    onClick={() => sendTestEmail(selected)}
                    disabled={sendingId !== ""}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {sendingId === selected.id
                      ? "Sending Test..."
                      : "Send Test Email"}
                  </button>
                )}
              {selected.status === "Draft" &&
                selected.channel === "Email" && (
                  <button
                    onClick={() => sendCustomerEmail(selected)}
                    disabled={
                      sendingId !== "" ||
                      !(selected.recipient || selected.enquiries?.customers?.email)
                    }
                    className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {sendingId === selected.id
                      ? "Sending to Customer..."
                      : "Send to Customer"}
                  </button>
                )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
