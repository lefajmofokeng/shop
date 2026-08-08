"use client";

import { useState } from "react";
import { submitAdApplication } from "@/lib/ads";

export default function AdvertisePage() {
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [mediaUrl, setMediaUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await submitAdApplication({
        businessName,
        contactName,
        contactEmail,
        description,
        mediaType,
        mediaUrl,
        linkUrl,
      });
      setSubmitted(true);
    } catch {
      setError("Something went wrong submitting your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <main className="p-8 max-w-lg mx-auto text-center">
        <h1 className="text-2xl font-bold mb-2">Application submitted!</h1>
        <p className="text-gray-600">
          We&apos;ll review your submission and get back to you at the email you provided within a few days.
        </p>
      </main>
    );
  }

  return (
    <main className="p-8 max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-2">Advertise on Cronos Shop</h1>
      <p className="text-gray-600 mb-6">
        Cronos Shop is visited daily by shoppers browsing verified local stores. Put your business
        in front of them with a featured spot on our homepage.
      </p>

      <div className="border rounded-lg p-4 mb-8 text-sm text-gray-600">
        <p className="font-semibold mb-2">How it works</p>
        <ol className="list-decimal list-inside flex flex-col gap-1">
          <li>Submit your ad details and creative below</li>
          <li>We review your submission (usually within a few days)</li>
          <li>If approved, we&apos;ll email you with pricing and payment details</li>
          <li>Once paid, your ad goes live in our homepage carousel</li>
        </ol>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Business / brand name"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />
        <input
          type="text"
          placeholder="Your name"
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />
        <input
          type="email"
          placeholder="Contact email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />
        <textarea
          placeholder="Tell us about what you're advertising"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />

        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={mediaType === "image"}
              onChange={() => setMediaType("image")}
            />
            Image
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={mediaType === "video"}
              onChange={() => setMediaType("video")}
            />
            Video (YouTube/Vimeo link)
          </label>
        </div>

        <input
          type="url"
          placeholder={mediaType === "image" ? "Image URL" : "Video URL"}
          value={mediaUrl}
          onChange={(e) => setMediaUrl(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />
        <input
          type="url"
          placeholder="Where should the ad link to? (your website, WhatsApp, etc.)"
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          required
          className="border rounded px-3 py-2"
        />

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-black text-white rounded px-3 py-2 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Application"}
        </button>
      </form>
    </main>
  );
}