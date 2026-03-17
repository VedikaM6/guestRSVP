"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  description: string | null;
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    date: "",
    location: "",
    description: "",
  });
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function loadEvents() {
    fetch("/api/events", { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (json.data) setEvents(json.data);
        else setError(json.message ?? "Failed to load");
      })
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function openCreate() {
    setForm({ name: "", date: "", location: "", description: "" });
    setEditingId(null);
    setModal("create");
    setSubmitError("");
  }

  function openEdit(ev: Event) {
    setForm({
      name: ev.name,
      date: ev.date.slice(0, 16),
      location: ev.location,
      description: ev.description ?? "",
    });
    setEditingId(ev.id);
    setModal("edit");
    setSubmitError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    setSaving(true);
    const url = modal === "edit" && editingId ? `/api/events/${editingId}` : "/api/events";
    const method = modal === "edit" ? "PATCH" : "POST";
    const body =
      method === "POST"
        ? { name: form.name, date: form.date, location: form.location, description: form.description || undefined }
        : {
            ...(form.name && { name: form.name }),
            ...(form.date && { date: form.date }),
            ...(form.location && { location: form.location }),
            description: form.description || undefined,
          };
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.message ?? "Failed to save");
        return;
      }
      setModal(null);
      setEditingId(null);
      loadEvents();
    } catch {
      setSubmitError("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/events/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const json = await res.json();
    if (res.ok) {
      setDeleteConfirm(null);
      loadEvents();
    } else {
      setSubmitError(json.message ?? "Failed to delete");
    }
  }

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Events</h1>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800"
        >
          Add event
        </button>
      </div>

      <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800">
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">Date</th>
              <th className="text-left p-3">Location</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev.id} className="border-t border-gray-200 dark:border-gray-700">
                <td className="p-3">{ev.name}</td>
                <td className="p-3">{new Date(ev.date).toLocaleString()}</td>
                <td className="p-3">{ev.location}</td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(ev)}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline mr-3"
                  >
                    Edit
                  </button>
                  {deleteConfirm === ev.id ? (
                    <>
                      <span className="text-sm text-gray-500 mr-2">Delete?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        className="text-sm text-red-600 hover:underline mr-2"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(null)}
                        className="text-sm hover:underline"
                      >
                        No
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(ev.id)}
                      className="text-sm text-red-600 dark:text-red-400 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {events.length === 0 && (
        <p className="text-gray-500 mt-4">No events yet. Add your first event above.</p>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-semibold mb-4">
              {modal === "create" ? "New event" : "Edit event"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && (
                <p className="text-sm text-red-600 dark:text-red-400">{submitError}</p>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date & time</label>
                <input
                  type="datetime-local"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  required={modal === "create"}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  required={modal === "create"}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description (optional)</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
