"use client";

import { useEffect, useState } from "react";

interface Event {
  id: string;
  name: string;
  date: string;
}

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

export default function InvitationsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [families, setFamilies] = useState<{ id: string; name: string }[]>([]);
  const [guests, setGuests] = useState<{ id: string; name: string; familyId: string | null }[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [filterEventId, setFilterEventId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [form, setForm] = useState({
    eventId: "",
    familyId: "" as string,
    guestId: "" as string,
    allowedCount: 1,
  });
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function loadEvents() {
    return fetch("/api/events", { credentials: "include" }).then((r) => r.json());
  }
  function loadFamilies() {
    return fetch("/api/families", { credentials: "include" }).then((r) => r.json());
  }
  function loadGuests() {
    return fetch("/api/guests", { credentials: "include" }).then((r) => r.json());
  }
  function loadInvitations() {
    const q = filterEventId ? `?eventId=${filterEventId}` : "";
    return fetch(`/api/invitations${q}`, { credentials: "include" }).then((r) => r.json());
  }

  function loadAll() {
    setLoading(true);
    Promise.all([loadEvents(), loadFamilies(), loadGuests()]).then(
      ([evRes, famRes, guestRes]) => {
        if (evRes.data) setEvents(evRes.data);
        if (famRes.data) setFamilies(famRes.data.map((f: { id: string; name: string }) => ({ id: f.id, name: f.name })));
        if (guestRes.data) setGuests(guestRes.data.map((g: { id: string; name: string; familyId: string | null }) => ({ id: g.id, name: g.name, familyId: g.familyId })));
        loadInvitations().then((invRes) => {
          if (invRes.data) setInvitations(invRes.data);
          setLoading(false);
        });
      }
    ).catch(() => {
      setError("Failed to load");
      setLoading(false);
    });
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadAll intentionally runs on filterEventId change
  }, [filterEventId]);

  function openCreate() {
    setForm({
      eventId: filterEventId || (events[0]?.id ?? ""),
      familyId: "",
      guestId: "",
      allowedCount: 1,
    });
    setEditingId(null);
    setModal("create");
    setSubmitError("");
  }

  function openEdit(inv: Invitation) {
    setForm({
      eventId: inv.eventId,
      familyId: inv.familyId ?? "",
      guestId: inv.guestId ?? "",
      allowedCount: inv.allowedCount,
    });
    setEditingId(inv.id);
    setModal("edit");
    setSubmitError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    setSaving(true);
    const isFamily = !!form.familyId;
    const body =
      modal === "create"
        ? {
            eventId: form.eventId,
            familyId: isFamily ? form.familyId : null,
            guestId: !isFamily ? form.guestId : null,
            allowedCount: form.allowedCount,
          }
        : { allowedCount: form.allowedCount };

    const url = modal === "edit" && editingId ? `/api/invitations/${editingId}` : "/api/invitations";
    const method = modal === "edit" ? "PATCH" : "POST";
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
      loadAll();
    } catch {
      setSubmitError("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/invitations/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const json = await res.json();
    if (res.ok) {
      setDeleteConfirm(null);
      loadAll();
    } else {
      setSubmitError(json.message ?? "Failed to delete");
    }
  }

  if (loading && invitations.length === 0) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const displayName = (inv: Invitation) =>
    inv.family ? inv.family.name : inv.guest?.name ?? "—";

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h1 className="text-2xl font-semibold">Invitations</h1>
        <div className="flex gap-2 items-center">
          <label className="text-sm">Filter by event:</label>
          <select
            value={filterEventId}
            onChange={(e) => setFilterEventId(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900"
          >
            <option value="">All events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800"
          >
            Add invitation
          </button>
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
              <th className="text-left p-3">RSVP</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invitations.map((inv) => (
              <tr key={inv.id} className="border-t border-gray-200 dark:border-gray-700">
                <td className="p-3">{inv.event.name}</td>
                <td className="p-3">{displayName(inv)}</td>
                <td className="p-3 text-right">{inv.allowedCount}</td>
                <td className="p-3">
                  <span
                    className={
                      inv.rsvpStatus === "ACCEPTED"
                        ? "text-green-600"
                        : inv.rsvpStatus === "DECLINED"
                        ? "text-red-600"
                        : ""
                    }
                  >
                    {inv.rsvpStatus} {inv.rsvpCount != null ? `(${inv.rsvpCount})` : ""}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => openEdit(inv)}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline mr-2"
                  >
                    Edit
                  </button>
                  {deleteConfirm === inv.id ? (
                    <>
                      <button type="button" onClick={() => handleDelete(inv.id)} className="text-sm text-red-600 hover:underline mr-2">Yes</button>
                      <button type="button" onClick={() => setDeleteConfirm(null)} className="text-sm hover:underline">No</button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(inv.id)}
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
      {invitations.length === 0 && (
        <p className="text-gray-500 mt-4">
          No invitations yet. Add events and guests/families, then assign invitations above.
        </p>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-semibold mb-4">
              {modal === "create" ? "New invitation" : "Edit allowed count"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && <p className="text-sm text-red-600 dark:text-red-400">{submitError}</p>}
              {modal === "create" && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">Event</label>
                    <select
                      value={form.eventId}
                      onChange={(e) => setForm((f) => ({ ...f, eventId: e.target.value }))}
                      required
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                    >
                      <option value="">Select event</option>
                      {events.map((ev) => (
                        <option key={ev.id} value={ev.id}>{ev.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Invite family or guest</label>
                    <select
                      value={form.familyId ? `family-${form.familyId}` : form.guestId ? `guest-${form.guestId}` : ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v.startsWith("family-")) {
                          setForm((f) => ({ ...f, familyId: v.slice(7), guestId: "" }));
                        } else if (v.startsWith("guest-")) {
                          setForm((f) => ({ ...f, guestId: v.slice(6), familyId: "" }));
                        } else {
                          setForm((f) => ({ ...f, familyId: "", guestId: "" }));
                        }
                      }}
                      required
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                    >
                      <option value="">Select…</option>
                      <optgroup label="Families">
                        {families.map((f) => (
                          <option key={f.id} value={`family-${f.id}`}>{f.name}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Standalone guests">
                        {guests.filter((g) => !g.familyId).map((g) => (
                          <option key={g.id} value={`guest-${g.id}`}>{g.name}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Allowed count</label>
                <input
                  type="number"
                  min={0}
                  value={form.allowedCount}
                  onChange={(e) => setForm((f) => ({ ...f, allowedCount: parseInt(e.target.value, 10) || 0 }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setModal(null)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
