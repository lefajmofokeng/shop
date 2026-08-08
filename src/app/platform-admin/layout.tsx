"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PlatformAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: "/platform-admin", label: "Shops" },
    { href: "/platform-admin/ads", label: "Ad Applications" },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <nav className="border-b px-8 pt-4">
        <div className="flex gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`pb-3 text-sm font-medium ${
                pathname === link.href
                  ? "border-b-2 border-black"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
      {children}
    </div>
  );
}