"use client";

import { useState } from "react";

export default function HeroBackground() {
  const [failed, setFailed] = useState(false);

  // High quality commerce fallback if local asset is missing
  const src = failed
    ? "https://images.unsplash.com/photo-1556742049-0a670f4a4591?q=80&w=2070&auto=format&fit=crop"
    : "https://images.pexels.com/photos/1181411/pexels-photo-1181411.jpeg";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Cronos Hero"
      onError={() => setFailed(true)}
      className="absolute inset-0 w-full h-full object-cover object-center"
    />
  );
}