"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";

// Sample reviews written for this demo. They are not from real patients.
const REVIEWS = [
  { name: "Amina R.", note: "Cardiology patient", text: "I found a heart specialist near me and booked a time in under a minute. The payment was simple and I got my confirmation straight away." },
  { name: "Daniel K.", note: "Dermatology patient", text: "Seeing the doctor's experience and free times before booking made me feel sure about my choice. No phone calls, no waiting." },
  { name: "Sofia M.", note: "Parent of two", text: "Booking a pediatrician for my daughter was calm and clear. I could cancel before paying when our plans changed." },
  { name: "Imran H.", note: "Orthopedics patient", text: "The doctor's page showed exactly where the clinic is and what the fee is. That honesty is rare." },
];

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (to: number) => setIndex((to + REVIEWS.length) % REVIEWS.length);

  // Moves to the next review every 6 seconds, unless the visitor is pointing at it.
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % REVIEWS.length), 6000);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section className="bg-secondary/60 py-20">
      <div className="mx-auto max-w-3xl px-5 text-center md:px-8">
        <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Patient voices</p>
        <h2 className="font-serif text-4xl text-forest md:text-5xl">What patients say</h2>

        <div
          className="relative mt-10"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          role="region"
          aria-roledescription="carousel"
          aria-label="Patient reviews"
        >
          <div className="overflow-hidden rounded-3xl border bg-card shadow-lg">
            {/* all reviews sit side by side; we slide the row left */}
            <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
              {REVIEWS.map((r, i) => (
                <figure key={r.name} aria-hidden={i !== index} className="w-full shrink-0 px-6 py-10 sm:px-14">
                  <Quote className="mx-auto mb-4 size-9 text-primary/40" aria-hidden />
                  <div className="mb-4 flex justify-center gap-1" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }, (_, s) => (
                      <Star key={s} className="size-5 fill-amber-400 text-amber-400" aria-hidden />
                    ))}
                  </div>
                  <blockquote className="font-serif text-xl leading-relaxed text-forest sm:text-2xl">&ldquo;{r.text}&rdquo;</blockquote>
                  <figcaption className="mt-6">
                    <span className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-secondary font-serif text-xl text-forest">{r.name[0]}</span>
                    <span className="block font-semibold">{r.name}</span>
                    <span className="text-sm text-muted-foreground">{r.note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="Previous review"
            onClick={() => go(index - 1)}
            className="absolute top-1/2 -left-3 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-card shadow-md transition hover:scale-110 hover:bg-secondary sm:-left-5"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next review"
            onClick={() => go(index + 1)}
            className="absolute top-1/2 -right-3 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-card shadow-md transition hover:scale-110 hover:bg-secondary sm:-right-5"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-6 flex justify-center gap-2" role="group" aria-label="Choose a review">
          {REVIEWS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              aria-label={`Show review ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn("h-2.5 cursor-pointer rounded-full transition-all", i === index ? "w-8 bg-primary" : "w-2.5 bg-primary/30 hover:bg-primary/60")}
            />
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">Sample reviews shown for demonstration.</p>
      </div>
    </section>
  );
}
