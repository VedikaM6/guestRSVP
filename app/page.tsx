import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-2xl font-semibold mb-4">Wedding Guest RSVP</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
        Manage guests and RSVPs for your wedding events.
      </p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          Register
        </Link>
      </div>
    </main>
  );
}
