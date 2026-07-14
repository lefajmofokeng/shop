import Link from "next/link";

export default function Home() {
  return (
    <main className="p-8 max-w-4xl mx-auto text-center">
      <h1 className="text-4xl font-bold mt-16 mb-4">
        Cronos Shop
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        The platform for launching your own phone and accessory store online.
      </p>

      <div className="flex items-center justify-center gap-4">
        <Link
          href="/signup-shop"
          className="bg-black text-white rounded px-6 py-3"
        >
          Create your store
        </Link>
        <Link
          href="/login"
          className="border rounded px-6 py-3"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}