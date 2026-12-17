
"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  unit: string;
  min_order_quantity: number;
  price_per_unit: number | null;
  is_active: boolean;
  created_at: string;
};

const emptyForm = {
  name: "",
  category: "Whole Spices",
  description: "",
  unit: "kg",
  min_order_quantity: "1",
  price_per_unit: "",
  is_active: true,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  async function loadProducts() {
    try {
      setError("");

      const response = await fetch("/api/products");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load products.");
      }

      setProducts(result.products || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return products;

    return products.filter((product) =>
      [product.name, product.category, product.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [products, search]);

  const activeCount = products.filter((p) => p.is_active).length;
  const inactiveCount = products.length - activeCount;

  function updateField(field: string, value: string | boolean) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category: product.category,
      description: product.description || "",
      unit: product.unit || "kg",
      min_order_quantity: String(product.min_order_quantity),
      price_per_unit:
        product.price_per_unit == null
          ? ""
          : String(product.price_per_unit),
      is_active: product.is_active,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing ? `/api/products/${editingId}` : "/api/products",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            min_order_quantity: Number(form.min_order_quantity),
            price_per_unit:
              form.price_per_unit === ""
                ? null
                : Number(form.price_per_unit),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save product.");
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);

      setSuccess(
        isEditing
          ? "Product updated successfully."
          : "Product added successfully."
      );

      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(product: Product) {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_active: !product.is_active,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update availability.");
      }

      setSuccess("Product availability updated.");
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update product."
      );
    }
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete product.");
      }

      setSuccess("Product deleted successfully.");
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete product."
      );
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Product Management
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your spice catalogue and product availability.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="rounded-lg bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-800"
        >
          + Add Product
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {products.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active Products</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Inactive Products</p>
          <p className="mt-2 text-2xl font-bold text-gray-500">
            {inactiveCount}
          </p>
        </div>

      </div>

      {/* Product Form */}
      {showForm && (
        <section className="mb-8 rounded-xl border bg-white p-6">

          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              Close
            </button>
          </div>

          <form onSubmit={saveProduct} className="space-y-4">

            <div className="grid gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product Name *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Example: Turmeric Powder"
                  className="w-full rounded-lg border p-3 text-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category *
                </label>

                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="w-full rounded-lg border bg-white p-3 text-gray-900"
                >
                  <option>Whole Spices</option>
                  <option>Ground Spices</option>
                  <option>Spice Blends</option>
                  <option>Seeds</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Unit
                </label>

                <select
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  className="w-full rounded-lg border bg-white p-3 text-gray-900"
                >
                  <option value="kg">Kilogram (kg)</option>
                  <option value="ton">Ton</option>
                  <option value="g">Gram (g)</option>
                  <option value="packet">Packet</option>
                  <option value="piece">Piece</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Minimum Order Quantity
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.min_order_quantity}
                  onChange={(e) =>
                    updateField("min_order_quantity", e.target.value)
                  }
                  className="w-full rounded-lg border p-3 text-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Price per Unit (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price_per_unit}
                  onChange={(e) =>
                    updateField("price_per_unit", e.target.value)
                  }
                  placeholder="Optional"
                  className="w-full rounded-lg border p-3 text-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Availability
                </label>

                <select
                  value={form.is_active ? "true" : "false"}
                  onChange={(e) =>
                    updateField("is_active", e.target.value === "true")
                  }
                  className="w-full rounded-lg border bg-white p-3 text-gray-900"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Product Description
              </label>

              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                placeholder="Describe the product..."
                className="w-full rounded-lg border p-3 text-gray-900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Save Product"}
            </button>

          </form>
        </section>
      )}

      {/* Search */}
      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, category or description..."
          className="w-full rounded-xl border bg-white p-4 text-gray-900"
        />
      </div>

      {/* Product List */}
      {loading && (
        <p className="text-gray-600">Loading products...</p>
      )}

      {!loading && filteredProducts.length === 0 && (
        <div className="rounded-xl border bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            No products found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Add your first product to get started.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {!loading &&
          filteredProducts.map((product) => (
            <article
              key={product.id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >

              <div className="flex flex-wrap items-start justify-between gap-3">

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {product.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {product.category}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${
                    product.is_active
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {product.is_active ? "Active" : "Inactive"}
                </span>

              </div>

              <p className="mt-4 text-sm text-gray-600">
                {product.description || "No description available."}
              </p>

              <div className="my-5 grid grid-cols-2 gap-3">

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">
                    Minimum Order
                  </p>

                  <p className="mt-1 font-semibold text-gray-900">
                    {product.min_order_quantity} {product.unit}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">
                    Price per Unit
                  </p>

                  <p className="mt-1 font-semibold text-gray-900">
                    {product.price_per_unit != null
                      ? `₹${Number(product.price_per_unit).toLocaleString("en-IN")}`
                      : "Not specified"}
                  </p>
                </div>

              </div>

              <div className="flex flex-wrap gap-2 border-t pt-4">

                <button
                  onClick={() => openEditForm(product)}
                  className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Edit
                </button>

                <button
                  onClick={() => toggleAvailability(product)}
                  className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  {product.is_active ? "Deactivate" : "Activate"}
                </button>

                <button
                  onClick={() => deleteProduct(product)}
                  className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>

              </div>

            </article>
          ))}

      </div>

    </main>
  );
}
