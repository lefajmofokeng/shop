"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard/store-details", label: "Store Details" },
    { href: "/dashboard", label: "Products" },
    { href: "/dashboard/orders", label: "Orders" },
    { href: "/dashboard/billing", label: "Billing" },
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