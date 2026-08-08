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
    <div className="hidden sm:block bg-white border-b border-gray-100">
      <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3">
          <span className="h-6 w-6 rounded-md bg-gradient-to-br from-blue-500 to-blue-700 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-500 mb-0.5">
              {current ? "Featured partner" : "Limited-time offer"}
            </p>
            <p className="text-base font-semibold text-gray-900 leading-tight">
              {current ? current.businessName : "Advertise your business on Cronos Shop"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-gray-100 rounded-full pl-5 pr-2 py-2">
          <p className="text-xs text-gray-600 max-w-xs">
            {current
              ? current.description
              : "Reach shoppers actively browsing local stores. Apply in minutes."}
          </p>
          <Link
            href={current ? current.linkUrl : "/advertise"}
            target={current ? "_blank" : undefined}
            rel={current ? "noopener noreferrer" : undefined}
            className="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-full px-4 py-2 transition-colors"
          >
            {current ? "Learn more" : "Get started"}
          </Link>
        </div>
      </div>
    </div>
  );
}