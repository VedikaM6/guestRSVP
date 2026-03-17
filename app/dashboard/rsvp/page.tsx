"use client";

import { useEffect, useState } from "react";

interface Invitation {
  id: string;
  eventId: string;
  familyId: string | null;
  guestId: string | null;
  allowedCount: number;
  rsvpStatus: string;
  rsvpCount: number | null;
  event: { id: string; name: string; date: string };
  family: { id: string; name: string } | null;
  guest: { id: string; name: string } | null;
}

export default function RsvpPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [events, setEvents] = useState<{ id: string; name: string }[]>([]);
  const [filterEventId, setFilterEventId] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ rsvp_status: "pending" as string, rsvp_count: 0 });
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function loadData() {
    setLoading(true);
    Promise.all([
      fetch("/api/events", { credentials: "include" }).then((r) => r.json()),
      fetch("/api/invitations", { credentials: "include" }).then((r) => r.json()),
    ]).then(([evRes, invRes]) => {
      if (evRes.data) setEvents(evRes.data);
      if (invRes.data) setInvitations(invRes.data);
      setLoading(false);
    }).catch(() => {
      setError("Failed to load");
      setLoading(false);
    });
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = invitations.filter((inv) => {
    if (filterEventId && inv.eventId !== filterEventId) return false;
    if (filterStatus && inv.rsvpStatus !== filterStatus) return false;
    return true;
  });

  function openEdit(inv: Invitation) {
    setEditingId(inv.id);
    setEditForm({
      rsvp_status: inv.rsvpStatus.toLowerCase(),
      rsvp_count: inv.rsvpCount ?? 0,
    });
    setSubmitError("");
  }

  async function handleSave() {
    if (!editingId) return;
    setSubmitError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/rsvp/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rsvp_status: editForm.rsvp_status,
          rsvp_count: editForm.rsvp_status === "accepted" ? editForm.rsvp_count : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.message ?? "Failed to update");
        return;
      }
      setEditingId(null);
      loadData();
    } catch {
      setSubmitError("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const displayName = (inv: Invitation) =>
    inv.family ? inv.family.name : inv.guest?.name ?? "—";

  if (loading && invitations.length === 0) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h1 className="text-2xl font-semibold">RSVP Tracking</h1>
        <div className="flex gap-2 items-center">
          <label className="text-sm">Event:</label>
          <select
            value={filterEventId}
            onChange={(e) => setFilterEventId(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900"
          >
            <option value="">All</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
          <label className="text-sm ml-2">Status:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900"
          >
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="DECLINED">Declined</option>
          </select>
        </div>
      </div>

      {submitError && <p className="text-sm text-red-600 dark:text-red-400 mb-2">{submitError}</p>}

      <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800">
              <th className="text-left p-3">Event</th>
              <th className="text-left p-3">Family / Guest</th>
              <th className="text-right p-3">Allowed</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3">Count</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id} className="border-t border-gray-200 dark:border-gray-700">
                <td className="p-3">{inv.event.name}</td>
                <td className="p-3">{displayName(inv)}</td>
                <td className="p-3 text-right">{inv.allowedCount}</td>
                <td className="p-3">
                  <span
                    className={
                      inv.rsvpStatus === "ACCEPTED"
                        ? "text-green-600 font-medium"
                        : inv.rsvpStatus === "DECLINED"
                        ? "text-red-600 font-medium"
                        : "text-gray-600"
                    }
                  >
                    {inv.rsvpStatus}
                  </span>
                </td>
                <td className="p-3 text-right">{inv.rsvpCount ?? "—"}</td>
                <td className="p-3 text-right">
                  {editingId === inv.id ? (
                    <div className="flex items-center justify-end gap-2">
                      <select
                        value={editForm.rsvp_status}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, rsvp_status: e.target.value }))
                        }
                        className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="declined">Declined</option>
                      </select>
                      {editForm.rsvp_status === "accepted" && (
                        <input
                          type="number"
                          min={0}
                          max={inv.allowedCount}
                          value={editForm.rsvp_count}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              rsvp_count: parseInt(e.target.value, 10) || 0,
                            }))
                          }
                          className="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-sm"
                        />
                      )}
                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-sm hover:underline"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEdit(inv)}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Update
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <p className="text-gray-500 mt-4">No invitations match the filters.</p>
      )}
    </div>
  );
}
