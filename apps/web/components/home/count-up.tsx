"use client";

import { useEffect, useRef, useState } from "react";

// A number that counts up from 0 when it scrolls into view.
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (reduced) return setShown(value);
      const started = performance.now();
      const duration = 1400;
      const tick = (now: number) => {
        const progress = Math.min((now - started) / duration, 1);
        setShown(Math.round(value * (1 - Math.pow(1 - progress, 3)))); // starts fast, ends slowly
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref}>
      {shown}
      {suffix}
    </span>
  );
}
