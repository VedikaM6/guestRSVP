import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import LogoutButton from "@/components/LogoutButton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <nav className="flex gap-4">
              <Link
                href="/dashboard"
                className="text-gray-700 dark:text-gray-300 hover:underline"
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/events"
                className="text-gray-700 dark:text-gray-300 hover:underline"
              >
                Events
              </Link>
              <Link
                href="/dashboard/guests"
                className="text-gray-700 dark:text-gray-300 hover:underline"
              >
                Guests & Families
              </Link>
              <Link
                href="/dashboard/invitations"
                className="text-gray-700 dark:text-gray-300 hover:underline"
              >
                Invitations
              </Link>
              <Link
                href="/dashboard/rsvp"
                className="text-gray-700 dark:text-gray-300 hover:underline"
              >
                RSVP
              </Link>
            </nav>
            <LogoutButton />
          </div>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
