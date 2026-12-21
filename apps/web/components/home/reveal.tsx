"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Wraps content so it fades in the first time it scrolls into view.
// "delay" (in milliseconds) lets a row of cards appear one after another.
export function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
}: {
  children?: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: "up" | "line";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // IntersectionObserver tells us when the element enters the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // only the first time
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ "--delay": `${delay}ms` } as React.CSSProperties}
      className={cn(variant === "line" ? "reveal-line" : "reveal", visible && "is-visible", className)}
    >
      {children}
    </div>
  );
}
