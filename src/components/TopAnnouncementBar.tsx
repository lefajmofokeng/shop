"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getActiveAds } from "@/lib/ads";
import { AdApplication } from "@/lib/types";

export default function TopAnnouncementBar() {
  const [ads, setAds] = useState<AdApplication[]>([]);

  useEffect(() => {
    getActiveAds().then(setAds).catch(() => setAds([]));
  }, []);

  const current = ads[0];

  return (
    <div className="w-full bg-white border-b border-gray-100">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Left Offer Text */}
        <div className="flex items-center gap-3">
          <span className="h-5 w-5 rounded bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold">
            ★
          </span>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
              {current ? "Featured partner" : "Limited-time offer"}
            </p>
            <p className="text-sm font-black text-gray-900 leading-tight">
              {current ? current.businessName : "Save 50% on Cronos Shop Pro for a year."}
            </p>
          </div>
        </div>

        {/* Right Offer Pill */}
        <div className="hidden md:flex items-center gap-3 bg-gray-100/80 rounded-full pl-4 pr-1.5 py-1.5 border border-gray-200/80">
          <p className="text-xs text-gray-600 max-w-xs truncate">
            {current
              ? current.description
              : "Get your store, secure payments, and features. Ends Aug 10."}
          </p>
          <Link
            href={current ? current.linkUrl : "/advertise"}
            target={current ? "_blank" : undefined}
            rel={current ? "noopener noreferrer" : undefined}
            className="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-full px-4 py-1.5 transition-colors shadow-sm"
          >
            {current ? "Learn more" : "Save now"}
          </Link>
        </div>
      </div>
    </div>
  );
}