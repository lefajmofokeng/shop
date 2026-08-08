"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdApplication } from "@/lib/types";

export default function AdCarousel({ ads }: { ads: AdApplication[] }) {
  const [index, setIndex] = useState(0);
  const totalSlides = ads.length + 1; // +1 for the default promo slide

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(timer);
  }, [totalSlides]);

  return (
    <div className="relative w-full h-64 rounded-lg overflow-hidden border">
      {index === 0 ? (
        <div className="w-full h-full flex flex-col items-center justify-center text-center bg-gradient-to-br from-gray-900 to-gray-700 text-white p-6">
          <p className="text-2xl font-bold mb-2">
            200+ shoppers visit Cronos Shop every day
          </p>
          <p className="text-gray-300 mb-4">
            Put your business in front of them with a featured spot right here.
          </p>
          <Link
            href="/advertise"
            className="bg-white text-black rounded px-5 py-2 font-semibold"
          >
            Get Started
          </Link>
        </div>
      ) : (
        (() => {
          const ad = ads[index - 1];
          return (
            <Link href={ad.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
              {ad.mediaType === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ad.mediaUrl}
                  alt={ad.businessName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-black">
                  <iframe
                    src={ad.mediaUrl}
                    className="w-full h-full"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  />
                </div>
              )}
            </Link>
          );
        })()
      )}

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {Array.from({ length: totalSlides }).map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`w-2 h-2 rounded-full ${i === index ? "bg-white" : "bg-white/40"}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}