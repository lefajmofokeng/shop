"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdApplication } from "@/lib/types";

export default function AdCarousel({ ads }: { ads: AdApplication[] }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalSlides = ads.length + 1; // +1 for default promo slide
  const duration = 6000; // 6 seconds per slide

  // Automatic slide rotation every 6 seconds (paused when isPaused is true)
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % totalSlides);
    }, duration);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused, index]);

  const handlePrev = () => {
    setIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % totalSlides);
  };

  const togglePause = () => {
    setIsPaused((prev) => !prev);
  };

  return (
    <div className="w-full">
      {/* Main Hero-Sized Carousel Container */}
      <section className="relative w-full overflow-hidden rounded-[28px] bg-gray-950 text-white min-h-[820px] flex items-center shadow-2xl">
        {Array.from({ length: totalSlides }).map((_, i) => {
          const isActive = i === index;
          return (
            <div
              key={i}
              className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out flex items-center ${
                isActive
                  ? "opacity-100 z-10 pointer-events-auto"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {i === 0 ? (
                /* Default Marketing Slide */
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-black/40 z-0" />

                  <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 sm:px-10 py-16">
                    <div className="max-w-3xl space-y-8 text-left">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold tracking-wide uppercase">
                        ⚡ Prime Marketplace Real Estate
                      </div>

                      <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white leading-[1.02]">
                        Reach thousands of eager buyers daily.
                      </h2>

                      <p className="text-gray-300 text-lg sm:text-xl font-normal leading-relaxed max-w-2xl">
                        Put your brand right in front of high-intent shoppers actively browsing local stores. Boost your store traffic, generate real leads, and scale your sales with a featured placement.
                      </p>

                      <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <Link
                          href="/advertise"
                          className="inline-block bg-blue-600 hover:bg-blue-500 text-white text-base font-bold rounded-full px-9 py-4 transition-all shadow-xl hover:scale-[1.02]"
                        >
                          Get Featured Now
                        </Link>
                        <span className="text-xs font-semibold text-gray-400">
                          Instant setup • High visibility guarantee
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* Active Advert Slide */
                (() => {
                  const ad = ads[i - 1];
                  return (
                    <div className="absolute inset-0 w-full h-full">
                      <Link
                        href={ad.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full h-full relative"
                      >
                        {ad.mediaType === "image" ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={ad.mediaUrl}
                            alt={ad.businessName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <iframe
                            src={ad.mediaUrl}
                            className="w-full h-full border-0 object-cover"
                            allow="autoplay; encrypted-media"
                            allowFullScreen
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                      </Link>
                    </div>
                  );
                })()
              )}
            </div>
          );
        })}
      </section>

      {/* Centered Controls Bar (Numbering, Progress Bar, Pause, Navigation) */}
      <div className="w-full flex justify-center mt-6">
        <div className="inline-flex items-center gap-6 bg-white border border-gray-200/90 rounded-full px-6 py-3 shadow-md">
          {/* Slide Numbering */}
          <span className="text-xs font-bold text-gray-500 tracking-widest uppercase shrink-0">
            {index + 1} / {totalSlides}
          </span>

          {/* Progress Bar Track */}
          <div className="w-40 sm:w-64 bg-gray-100 h-1.5 rounded-full overflow-hidden relative">
            <div
              key={`${index}-${isPaused}`}
              className="bg-blue-600 h-full rounded-full"
              style={{
                width: isPaused ? "100%" : "0%",
                animation: isPaused
                  ? "none"
                  : `carouselProgress ${duration}ms linear forwards`,
              }}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={togglePause}
              aria-label={isPaused ? "Resume Autoplay" : "Pause Autoplay"}
              className="w-8 h-8 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer text-xs font-bold"
            >
              {isPaused ? "▶" : "❚❚"}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Slide"
              className="w-8 h-8 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer text-xs font-bold"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Slide"
              className="w-8 h-8 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 flex items-center justify-center transition-all shadow-sm active:scale-95 cursor-pointer text-xs font-bold"
            >
              →
            </button>
          </div>
        </div>

        <style jsx>{`
          @keyframes carouselProgress {
            from {
              width: 0%;
            }
            to {
              width: 100%;
            }
          }
        `}</style>
      </div>
    </div>
  );
}