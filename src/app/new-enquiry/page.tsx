
"use client";

import { useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  unit: string;
  min_order_quantity: number;
  price_per_unit: number | null;
  is_active: boolean;
};

const initialForm = {
  full_name: "",
  company_name: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  customer_type: "Retailer",
  product_name: "",
  quantity: "100",
  quantity_unit: "",
  message: "",
};

export default function NewEnquiryPage() {
  const [loading, setLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsError, setProductsError] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState(initialForm);

  // Load active products from Supabase
  useEffect(() => {
    async function loadProducts() {
      try {
        setProductsError("");

        const response = await fetch("/api/products?active=true");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load products."
          );
        }

        const activeProducts: Product[] = result.products || [];

        setProducts(activeProducts);

        if (activeProducts.length > 0) {
          setForm((previous) => ({
            ...previous,
            product_name: activeProducts[0].name,
            quantity_unit: activeProducts[0].unit || "kg",
          }));
        }
      } catch (err) {
        setProductsError(
          err instanceof Error
            ? err.message
            : "Unable to load products."
        );
      } finally {
        setProductsLoading(false);
      }
    }

    loadProducts();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;

    if (name === "product_name") {
      const selectedProduct = products.find(
        (product) => product.name === value
      );

      setForm((previous) => ({
        ...previous,
        product_name: value,
        quantity_unit: selectedProduct?.unit || "kg",
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      if (products.length === 0) {
        throw new Error(
          "No active products are available. Please contact the factory."
        );
      }

      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Submission failed.");
      }

      // Customer-facing confirmation only.
      // Internal lead score and category remain in the database.
      setSuccess(
        "Thank you! Your enquiry has been submitted successfully."
      );

      const firstProduct = products[0];

      setForm({
        ...initialForm,
        product_name: firstProduct?.name || "",
        quantity_unit: firstProduct?.unit || "",
      });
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

  const selectedProduct = products.find(
    (product) => product.name === form.product_name
  );

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-green-700">
            SPICEFLOW AI / ENQUIRIES
          </p>

          <h1 className="text-3xl font-bold text-gray-900">
            New Customer Enquiry
          </h1>

          <p className="mt-2 text-gray-500">
            Capture customer details and spice product requirements.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm"
        >

          {/* Customer Information */}
          <section>
            <h2 className="mb-5 text-lg font-semibold text-gray-900">
              Customer Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Full Name *
                </label>

                <input
                  required
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Company Name
                </label>

                <input
                  name="company_name"
                  value={form.company_name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Company name"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="customer@example.com"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Phone Number *
                </label>

                <input
                  required
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Phone number"
                />
              </div>

              <div>
                <label className={labelClass}>City</label>

                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="City"
                />
              </div>

              <div>
                <label className={labelClass}>State</label>

                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="State"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Customer Type
                </label>

                <select
                  name="customer_type"
                  value={form.customer_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Retailer</option>
                  <option>Wholesaler</option>
                  <option>Distributor</option>
                  <option>Manufacturer</option>
                  <option>Other</option>
                </select>
              </div>

            </div>
          </section>

          <hr />

          {/* Product Requirements */}
          <section>
            <h2 className="mb-5 text-lg font-semibold text-gray-900">
              Product Requirements
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Spice Product *
                </label>

                <select
                  required
                  name="product_name"
                  value={form.product_name}
                  onChange={handleChange}
                  disabled={productsLoading || products.length === 0}
                  className={inputClass}
                >
                  {productsLoading ? (
                    <option value="">Loading products...</option>
                  ) : products.length === 0 ? (
                    <option value="">No active products available</option>
                  ) : (
                    products.map((product) => (
                      <option
                        key={product.id}
                        value={product.name}
                      >
                        {product.name} ({product.category})
                      </option>
                    ))
                  )}
                </select>

                {productsError && (
                  <p className="mt-2 text-sm text-red-600">
                    {productsError}
                  </p>
                )}

                {selectedProduct?.description && (
                  <p className="mt-2 text-sm text-gray-500">
                    {selectedProduct.description}
                  </p>
                )}

                {selectedProduct && (
                  <p className="mt-2 text-xs text-gray-500">
                    Minimum order: {selectedProduct.min_order_quantity}{" "}
                    {selectedProduct.unit}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Required Quantity *
                </label>

                <input
                  required
                  type="number"
                  min={selectedProduct?.min_order_quantity || 0.01}
                  step="0.01"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Unit
                </label>

                <input
                  readOnly
                  value={form.quantity_unit}
                  className={`${inputClass} bg-gray-100`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Enquiry Message
                </label>

                <textarea
                  required
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={4}
                  className={inputClass}
                  placeholder="Describe product quality, packaging, delivery requirements, etc."
                />
              </div>

            </div>
          </section>

          {/* Customer Success Message */}
          {success && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border-2 border-green-300 bg-white p-5 shadow-sm"
            >
              <div className="mt-0.5 shrink-0">
                <svg
                  className="h-7 w-7 text-green-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <div>
                <h3 className="text-lg font-bold leading-7 text-green-800">
                  Enquiry Submitted Successfully!
                </h3>

                <p className="mt-1 text-base leading-6 text-gray-700">
                  Thank you for contacting us. Our team will review
                  your enquiry and get back to you soon.
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              productsLoading ||
              products.length === 0 ||
              Boolean(productsError)
            }
            className="w-full rounded-lg bg-green-800 px-6 py-4 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Saving Enquiry..."
              : productsLoading
              ? "Loading Products..."
              : "Submit Customer Enquiry"}
          </button>

          <p className="text-center text-xs text-gray-400">
            Powered by SpiceFlow AI Business Automation
          </p>

        </form>
      </div>
    </main>
  );
}
