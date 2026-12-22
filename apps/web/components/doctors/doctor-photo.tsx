"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

// The doctor's picture, or their initial when there is no picture (or the picture link is broken).
export function DoctorPhoto({ name, imageUrl, className }: { name: string; imageUrl?: string; className?: string }) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const box = cn("size-20 shrink-0 rounded-2xl bg-secondary", className);
  if (imageUrl && imageUrl !== brokenUrl) {
    // Doctors can link pictures from any website, so the plain <img> tag is used here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={name} loading="lazy" onError={() => setBrokenUrl(imageUrl)} className={cn(box, "object-cover")} />;
  }
  const initial = name.replace(/^Dr\.?\s+/i, "").charAt(0).toUpperCase();
  return (
    <span aria-hidden className={cn(box, "flex items-center justify-center font-serif text-3xl text-forest")}>
      {initial}
    </span>
  );
}
