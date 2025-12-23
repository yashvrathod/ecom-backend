"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";

type Category = { id: string; name: string; slug: string };

type ProductListItem = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category?: { name: string };
  images: string[];
  active: boolean;
  createdAt: string;
};

type ProductDetail = {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice: number | null;
  stock: number;
  images: string[];
  categoryId: string;
  brand: string | null;
  highlights: string[];
  active: boolean;
};

type ProductFormState = {
  name: string;
  description: string;
  price: number;
  comparePrice?: number;
  stock: number;
  categoryId: string;
  brand?: string;
  highlights: string;
  images: string;
  active: boolean;
};

function toFormState(p?: ProductDetail | null): ProductFormState {
  return {
    name: p?.name ?? "",
    description: p?.description ?? "",
    price: p?.price ?? 0,
    comparePrice: p?.comparePrice ?? undefined,
    stock: p?.stock ?? 0,
    categoryId: p?.categoryId ?? "",
    brand: p?.brand ?? "",
    highlights: (p?.highlights ?? []).join("\n"),
    images: (p?.images ?? []).join("\n"),
    active: p?.active ?? true,
  };
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductDetail | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const fetchProducts = async () => {
    const res = await fetch("/api/products?limit=200");
    const data = await res.json();
    setProducts(data.products || []);
  };

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data.categories || []);
  };

  useEffect(() => {
    void fetchProducts();
    void fetchCategories();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setEditingProduct(null);
    setShowModal(true);
  };

  const openEdit = async (id: string) => {
    setEditingId(id);
    setEditingProduct(null);
    setShowModal(true);
    setLoadingEdit(true);
    try {
      const res = await fetch(`/api/products/${id}`);
      const data = await res.json();
      setEditingProduct(data.product);
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await fetchProducts();
  };

  const closeModal = async () => {
    setShowModal(false);
    setEditingId(null);
    setEditingProduct(null);
    await fetchProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-gray-600">Create, edit, and delete products</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-3">
          <Search size={18} className="text-gray-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Product</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Price</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Stock</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredProducts.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                      {p.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      ) : null}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{p.name}</div>
                      <div className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{p.category?.name ?? "-"}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  ₹{p.price.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{p.stock}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${p.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                  >
                    {p.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded"
                      onClick={() => window.open(`/shop/products/${p.id}`, "_blank")}
                      title="View"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded"
                      onClick={() => void openEdit(p.id)}
                      title="Edit"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded"
                      onClick={() => void handleDelete(p.id)}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredProducts.length === 0 ? (
          <div className="p-6 text-center text-gray-600">No products found.</div>
        ) : null}
      </div>

      {showModal ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Product" : "Add Product"}
              </h2>
              <button className="text-gray-600 hover:text-gray-900" onClick={() => void closeModal()}>
                Close
              </button>
            </div>

            {editingId && loadingEdit ? (
              <div className="py-10 text-center text-gray-600">Loading product...</div>
            ) : (
              <ProductForm
                categories={categories}
                initial={toFormState(editingProduct)}
                productId={editingId}
                onDone={() => void closeModal()}
              />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ProductForm({
  categories,
  initial,
  productId,
  onDone,
}: {
  categories: Category[];
  initial: ProductFormState;
  productId: string | null;
  onDone: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProductFormState>(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
        stock: Number(form.stock),
        categoryId: form.categoryId,
        brand: form.brand || undefined,
        highlights: form.highlights
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        images: form.images
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        active: form.active,
      };

      const url = productId ? `/api/products/${productId}` : "/api/products";
      const method = productId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to save product");
      }

      onDone();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            className="w-full px-3 py-2 border rounded"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            className="w-full px-3 py-2 border rounded"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            required
          >
            <option value="" disabled>
              Select category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          className="w-full px-3 py-2 border rounded min-h-28"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
          <input
            type="number"
            step="0.01"
            className="w-full px-3 py-2 border rounded"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Compare price</label>
          <input
            type="number"
            step="0.01"
            className="w-full px-3 py-2 border rounded"
            value={form.comparePrice ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                comparePrice: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
          <input
            type="number"
            className="w-full px-3 py-2 border rounded"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
          <input
            className="w-full px-3 py-2 border rounded"
            value={form.brand ?? ""}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
          />
          <span className="text-sm text-gray-700">Active</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Images (one URL per line)
          </label>
          <textarea
            className="w-full px-3 py-2 border rounded min-h-28"
            value={form.images}
            onChange={(e) => setForm({ ...form, images: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Highlights (one per line)
          </label>
          <textarea
            className="w-full px-3 py-2 border rounded min-h-28"
            value={form.highlights}
            onChange={(e) => setForm({ ...form, highlights: e.target.value })}
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          disabled={saving}
          className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-60"
          type="submit"
        >
          {saving ? "Saving..." : productId ? "Update" : "Create"}
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          onClick={onDone}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
