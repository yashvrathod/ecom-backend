"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useMemo, useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";

type Banner = {
  id: string;
  title: string;
  subtitle: string | null;
  image: string;
  link: string | null;
  active: boolean;
  order: number;
  createdAt: string;
};

type BannerFormState = {
  title: string;
  subtitle: string;
  image: string;
  link: string;
  active: boolean;
  order: number;
};

function toFormState(b?: Banner | null): BannerFormState {
  return {
    title: b?.title ?? "",
    subtitle: b?.subtitle ?? "",
    image: b?.image ?? "",
    link: b?.link ?? "",
    active: b?.active ?? true,
    order: b?.order ?? 0,
  };
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);

  const fetchBanners = async () => {
    const res = await fetch("/api/admin/banners");
    const data = await res.json();
    setBanners(data.banners || []);
  };

  useEffect(() => {
    void fetchBanners();
  }, []);

  const ordered = useMemo(() => {
    return [...banners].sort((a, b) => a.order - b.order);
  }, [banners]);

  const openCreate = () => {
    setEditing(null);
    setShowModal(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setShowModal(true);
  };

  const close = async () => {
    setShowModal(false);
    setEditing(null);
    await fetchBanners();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    await fetchBanners();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Banners</h1>
          <p className="text-sm text-gray-600">Home page banners</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Plus size={18} /> Add Banner
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Order</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Banner</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Active</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ordered.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-700">{b.order}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-12 bg-gray-100 rounded overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{b.title}</div>
                      {b.subtitle ? (
                        <div className="text-xs text-gray-500">{b.subtitle}</div>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${b.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                  >
                    {b.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded"
                      onClick={() => openEdit(b)}
                      title="Edit"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded"
                      onClick={() => void remove(b.id)}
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

        {ordered.length === 0 ? (
          <div className="p-6 text-center text-gray-600">No banners yet.</div>
        ) : null}
      </div>

      {showModal ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{editing ? "Edit Banner" : "Add Banner"}</h2>
              <button className="text-gray-600 hover:text-gray-900" onClick={() => void close()}>
                Close
              </button>
            </div>

            <BannerForm
              initial={toFormState(editing)}
              bannerId={editing?.id ?? null}
              onDone={() => void close()}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function BannerForm({
  initial,
  bannerId,
  onDone,
}: {
  initial: BannerFormState;
  bannerId: string | null;
  onDone: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<BannerFormState>(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle || undefined,
        image: form.image,
        link: form.link || undefined,
        active: form.active,
        order: Number(form.order),
      };

      const url = bannerId ? `/api/admin/banners/${bannerId}` : "/api/admin/banners";
      const method = bannerId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to save banner");
      }

      onDone();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save banner");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            className="w-full px-3 py-2 border rounded"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
          <input
            type="number"
            className="w-full px-3 py-2 border rounded"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
        <input
          className="w-full px-3 py-2 border rounded"
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
        <input
          className="w-full px-3 py-2 border rounded"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Link</label>
        <input
          className="w-full px-3 py-2 border rounded"
          value={form.link}
          onChange={(e) => setForm({ ...form, link: e.target.value })}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.active}
          onChange={(e) => setForm({ ...form, active: e.target.checked })}
        />
        <span className="text-sm text-gray-700">Active</span>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          disabled={saving}
          className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-60"
          type="submit"
        >
          {saving ? "Saving..." : bannerId ? "Update" : "Create"}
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
