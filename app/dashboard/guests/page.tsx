"use client";

import { useEffect, useState } from "react";

interface Family {
  id: string;
  name: string;
  guests: Guest[];
}

interface Guest {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  familyId: string | null;
  isPoc: boolean;
  family?: { id: string; name: string } | null;
}

export default function GuestsPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [standaloneGuests, setStandaloneGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"family" | "guest" | null>(null);
  const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: "family" | "guest"; id: string } | null>(null);
  const [familyForm, setFamilyForm] = useState({ name: "" });
  const [guestForm, setGuestForm] = useState({
    name: "",
    phone: "",
    email: "",
    familyId: "" as string,
    isPoc: false,
  });
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function loadData() {
    setLoading(true);
    Promise.all([
      fetch("/api/families", { credentials: "include" }).then((r) => r.json()),
      fetch("/api/guests", { credentials: "include" }).then((r) => r.json()),
    ]).then(([famRes, guestRes]) => {
      if (famRes.error) {
        setError(famRes.message ?? "Failed to load");
        setLoading(false);
        return;
      }
      const famList: Family[] = famRes.data ?? [];
      const guestList: Guest[] = guestRes.data ?? [];
      setFamilies(
        famList.map((f: Family) => ({
          ...f,
          guests: guestList.filter((g: Guest) => g.familyId === f.id),
        }))
      );
      setStandaloneGuests(guestList.filter((g: Guest) => !g.familyId));
      setLoading(false);
    }).catch(() => {
      setError("Failed to load");
      setLoading(false);
    });
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateFamily() {
    setFamilyForm({ name: "" });
    setEditingFamilyId(null);
    setModal("family");
    setSubmitError("");
  }

  function openEditFamily(f: Family) {
    setFamilyForm({ name: f.name });
    setEditingFamilyId(f.id);
    setModal("family");
    setSubmitError("");
  }

  function openCreateGuest(familyId?: string) {
    setGuestForm({
      name: "",
      phone: "",
      email: "",
      familyId: familyId ?? "",
      isPoc: false,
    });
    setEditingGuestId(null);
    setModal("guest");
    setSubmitError("");
  }

  function openEditGuest(g: Guest) {
    setGuestForm({
      name: g.name,
      phone: g.phone ?? "",
      email: g.email ?? "",
      familyId: g.familyId ?? "",
      isPoc: g.isPoc,
    });
    setEditingGuestId(g.id);
    setModal("guest");
    setSubmitError("");
  }

  async function saveFamily(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    setSaving(true);
    const url = editingFamilyId ? `/api/families/${editingFamilyId}` : "/api/families";
    const method = editingFamilyId ? "PATCH" : "POST";
    const body = editingFamilyId ? { name: familyForm.name } : familyForm;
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
      setEditingFamilyId(null);
      loadData();
    } catch {
      setSubmitError("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function saveGuest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    setSaving(true);
    const url = editingGuestId ? `/api/guests/${editingGuestId}` : "/api/guests";
    const method = editingGuestId ? "PATCH" : "POST";
    const body = {
      name: guestForm.name,
      phone: guestForm.phone || undefined,
      email: guestForm.email || undefined,
      familyId: guestForm.familyId || null,
      isPoc: guestForm.isPoc,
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
      setEditingGuestId(null);
      loadData();
    } catch {
      setSubmitError("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function doDelete(type: "family" | "guest", id: string) {
    const url = type === "family" ? `/api/families/${id}` : `/api/guests/${id}`;
    const res = await fetch(url, { method: "DELETE", credentials: "include" });
    const json = await res.json();
    if (res.ok) {
      setDeleteConfirm(null);
      loadData();
    } else {
      setSubmitError(json.message ?? "Failed to delete");
    }
  }

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Guests & Families</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={openCreateFamily}
            className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Add family
          </button>
          <button
            type="button"
            onClick={() => openCreateGuest()}
            className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800"
          >
            Add guest
          </button>
        </div>
      </div>

      {submitError && <p className="text-sm text-red-600 dark:text-red-400 mb-2">{submitError}</p>}

      {families.map((fam) => (
        <div key={fam.id} className="mb-6 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 flex items-center justify-between">
            <span className="font-medium">{fam.name}</span>
            <div>
              <button
                type="button"
                onClick={() => openEditFamily(fam)}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline mr-2"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => openCreateGuest(fam.id)}
                className="text-sm text-gray-600 dark:text-gray-400 hover:underline mr-2"
              >
                Add guest
              </button>
              {deleteConfirm?.type === "family" && deleteConfirm?.id === fam.id ? (
                <>
                  <span className="text-sm text-gray-500 mr-2">Delete family?</span>
                  <button type="button" onClick={() => doDelete("family", fam.id)} className="text-sm text-red-600 hover:underline mr-2">Yes</button>
                  <button type="button" onClick={() => setDeleteConfirm(null)} className="text-sm hover:underline">No</button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setDeleteConfirm({ type: "family", id: fam.id })}
                  className="text-sm text-red-600 dark:text-red-400 hover:underline"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800/50">
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">POC</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fam.guests.map((g) => (
                <tr key={g.id} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="p-3">{g.name}</td>
                  <td className="p-3">{g.phone ?? "—"}</td>
                  <td className="p-3">{g.email ?? "—"}</td>
                  <td className="p-3">{g.isPoc ? "Yes" : "—"}</td>
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => openEditGuest(g)} className="text-sm text-blue-600 dark:text-blue-400 hover:underline mr-2">Edit</button>
                    {deleteConfirm?.type === "guest" && deleteConfirm?.id === g.id ? (
                      <>
                        <span className="text-sm text-gray-500 mr-2">Delete?</span>
                        <button type="button" onClick={() => doDelete("guest", g.id)} className="text-sm text-red-600 hover:underline mr-2">Yes</button>
                        <button type="button" onClick={() => setDeleteConfirm(null)} className="text-sm hover:underline">No</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setDeleteConfirm({ type: "guest", id: g.id })} className="text-sm text-red-600 dark:text-red-400 hover:underline">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {fam.guests.length === 0 && (
            <p className="p-3 text-gray-500 text-sm">No guests in this family. Add a guest and mark at least one as POC.</p>
          )}
        </div>
      ))}

      {standaloneGuests.length > 0 && (
        <div className="mb-6 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 font-medium">Standalone guests</div>
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800/50">
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">Email</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {standaloneGuests.map((g) => (
                <tr key={g.id} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="p-3">{g.name}</td>
                  <td className="p-3">{g.phone ?? "—"}</td>
                  <td className="p-3">{g.email ?? "—"}</td>
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => openEditGuest(g)} className="text-sm text-blue-600 dark:text-blue-400 hover:underline mr-2">Edit</button>
                    {deleteConfirm?.type === "guest" && deleteConfirm?.id === g.id ? (
                      <>
                        <span className="text-sm text-gray-500 mr-2">Delete?</span>
                        <button type="button" onClick={() => doDelete("guest", g.id)} className="text-sm text-red-600 hover:underline mr-2">Yes</button>
                        <button type="button" onClick={() => setDeleteConfirm(null)} className="text-sm hover:underline">No</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setDeleteConfirm({ type: "guest", id: g.id })} className="text-sm text-red-600 dark:text-red-400 hover:underline">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === "family" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-semibold mb-4">{editingFamilyId ? "Edit family" : "New family"}</h2>
            <form onSubmit={saveFamily} className="space-y-4">
              {submitError && <p className="text-sm text-red-600 dark:text-red-400">{submitError}</p>}
              <div>
                <label className="block text-sm font-medium mb-1">Family name</label>
                <input
                  type="text"
                  value={familyForm.name}
                  onChange={(e) => setFamilyForm((f) => ({ ...f, name: e.target.value }))}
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

      {modal === "guest" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-lg font-semibold mb-4">{editingGuestId ? "Edit guest" : "New guest"}</h2>
            <form onSubmit={saveGuest} className="space-y-4">
              {submitError && <p className="text-sm text-red-600 dark:text-red-400">{submitError}</p>}
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={guestForm.name}
                  onChange={(e) => setGuestForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone (optional)</label>
                <input
                  type="text"
                  value={guestForm.phone}
                  onChange={(e) => setGuestForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email (optional)</label>
                <input
                  type="email"
                  value={guestForm.email}
                  onChange={(e) => setGuestForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Family (optional)</label>
                <select
                  value={guestForm.familyId}
                  onChange={(e) => setGuestForm((f) => ({ ...f, familyId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                >
                  <option value="">— Standalone —</option>
                  {families.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              {guestForm.familyId && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPoc"
                    checked={guestForm.isPoc}
                    onChange={(e) => setGuestForm((f) => ({ ...f, isPoc: e.target.checked }))}
                  />
                  <label htmlFor="isPoc" className="text-sm">Point of contact (POC)</label>
                </div>
              )}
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
