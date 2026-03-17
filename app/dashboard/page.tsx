"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardData {
  totalGuests: number;
  rsvpCounts: { pending: number; accepted: number; declined: number };
  eventCounts: { eventId: string; eventName: string; total: number; pending: number; accepted: number; declined: number }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard", { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (json.error) setError(json.message ?? "Failed to load");
        else setData(json.data);
      })
      .catch(() => setError("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Total guests</p>
          <p className="text-2xl font-semibold">{data.totalGuests}</p>
        </div>
        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Pending RSVP</p>
          <p className="text-2xl font-semibold">{data.rsvpCounts.pending}</p>
        </div>
        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Accepted</p>
          <p className="text-2xl font-semibold text-green-600">{data.rsvpCounts.accepted}</p>
        </div>
        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-400">Declined</p>
          <p className="text-2xl font-semibold text-red-600">{data.rsvpCounts.declined}</p>
        </div>
      </div>
      <div>
        <h2 className="text-lg font-medium mb-3">By event</h2>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200 dark:border-gray-700">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800">
                <th className="text-left p-3">Event</th>
                <th className="text-right p-3">Invitations</th>
                <th className="text-right p-3">Pending</th>
                <th className="text-right p-3">Accepted</th>
                <th className="text-right p-3">Declined</th>
              </tr>
            </thead>
            <tbody>
              {data.eventCounts.map((row) => (
                <tr key={row.eventId} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="p-3">{row.eventName}</td>
                  <td className="p-3 text-right">{row.total}</td>
                  <td className="p-3 text-right">{row.pending}</td>
                  <td className="p-3 text-right text-green-600">{row.accepted}</td>
                  <td className="p-3 text-right text-red-600">{row.declined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.eventCounts.length === 0 && (
          <p className="text-gray-500 mt-2">No events yet. <Link href="/dashboard/events" className="underline">Add events</Link> and assign invitations.</p>
        )}
      </div>
    </div>
  );
}
