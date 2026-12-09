"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export function ShareButton({
  title,
  text,
  url,
  className,
}: {
  title?: string;
  text?: string;
  url?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
    const shareData = { title: title || "CLICKME", text: text || "", url: shareUrl };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      throw new Error("no-share");
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {}
    }
  }

  return (
    <button
      onClick={() => void share()}
      aria-label="Bagikan"
      className={className || "inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"}
    >
      {copied ? <Check size={14} /> : <Share2 size={14} />} {copied ? "Salin!" : ""}
    </button>
  );
}
