"use client";

import { useState } from "react";

export default function HeroBackground() {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="https://images.pexels.com/photos/1181411/pexels-photo-1181411.jpeg"
      alt=""
      onError={() => setFailed(true)}
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}