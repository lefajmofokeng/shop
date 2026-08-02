import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-8 max-w-lg mx-auto text-center">
      <h1 className="text-2xl font-bold mb-2">Page not found</h1>
      <p className="text-gray-600 mb-6">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link href="/" className="underline">
        Return to homepage
      </Link>
    </main>
  );
}