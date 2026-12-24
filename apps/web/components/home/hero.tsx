"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, CalendarCheck, CalendarDays, Search, ShieldCheck } from "lucide-react";
import { DEPARTMENTS } from "@wellnest/shared";
import { AvatarStack } from "@/components/home/avatar-stack";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const WORDS = ["simple", "personal", "closer", "easier"];
const TIMES = ["09:00 AM", "10:30 AM", "12:00 PM", "02:30 PM", "04:00 PM", "05:30 PM"];

// Moves its content a little when the mouse moves over the hero. "depth" = how far it moves.
function Parallax({ depth, className, children }: { depth: number; className?: string; children: React.ReactNode }) {
  return (
    <div
      className={className}
      style={{
        transform: `translate(calc(var(--mx, 0) * ${depth}px), calc(var(--my, 0) * ${depth}px))`,
        transition: "transform 0.25s ease-out",
      }}
    >
      {children}
    </div>
  );
}

export function Hero() {
  const [word, setWord] = useState(0);
  const [days, setDays] = useState<{ label: string; date: string }[]>([]);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(1);

  // The headline word changes every 2.5 seconds.
  useEffect(() => {
    const timer = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2500);
    return () => clearInterval(timer);
  }, []);

  // The next five days, worked out in the browser so they match the visitor's own calendar.
  useEffect(() => {
    setDays(
      Array.from({ length: 5 }, (_, i) => {
        const d = new Date(Date.now() + i * 86400000);
        return {
          label: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
          date: d.toLocaleDateString("en-US", { day: "numeric" }),
        };
      }),
    );
  }, []);

  function onMove(event: React.MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", String(((event.clientX - box.left) / box.width - 0.5) * 2));
    event.currentTarget.style.setProperty("--my", String(((event.clientY - box.top) / box.height - 0.5) * 2));
  }
  function onLeave(event: React.MouseEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty("--mx", "0");
    event.currentTarget.style.setProperty("--my", "0");
  }

  return (
    <section className="relative overflow-hidden">
      {/* soft background shapes */}
      {/* soft glows made with gradients (a CSS blur filter on big shapes makes Android phones flicker) */}
      <div aria-hidden className="pointer-events-none absolute -top-32 -left-32 size-[520px] bg-[radial-gradient(closest-side,var(--secondary),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute right-0 bottom-0 size-[460px] bg-[radial-gradient(closest-side,rgb(84_124_98/0.12),transparent)]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 py-14 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        {/* ---- left: words ---- */}
        <div className="min-w-0">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-4 py-1.5 text-sm font-medium text-forest">
            <span className="animate-pulse-ring size-2 rounded-full bg-primary" aria-hidden />
            Verified doctors. Real appointments.
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] text-forest md:text-7xl">
            Healthcare made
            <br />
            {/* key makes React replay the animation each time the word changes */}
            <span key={word} className="animate-word inline-block text-primary" aria-live="off">
              {WORDS[word]}.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Find a trusted specialist, pick a time that suits you, and pay securely, all in one place.
          </p>

          {/* a plain form: it opens /doctors with the choices in the address */}
          <form action="/doctors" className="mt-8 grid gap-3 rounded-2xl border bg-card p-3 shadow-sm sm:grid-cols-[1fr_1fr_auto]">
            <label className="sr-only" htmlFor="hero-department">
              Department
            </label>
            <select
              id="hero-department"
              name="department"
              defaultValue=""
              className="h-12 rounded-lg bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="">Any department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor="hero-city">
              City
            </label>
            <Input id="hero-city" name="city" placeholder="City, e.g. Dhaka" className="bg-background" />
            <Button type="submit" size="lg" className="group">
              <Search className="transition-transform group-hover:scale-110" /> Search
            </Button>
          </form>

          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            <AvatarStack ids={[1, 2, 5, 7, 4]} ring="ring-background" />
            <p className="min-w-0 flex-1 basis-56 text-sm text-muted-foreground">
              <span className="font-semibold text-forest">Verified specialists</span> across 7 departments, ready to see you.
            </p>
          </div>

          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["Licenses checked by our team", "Secure card payments", "Book in under a minute"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-primary" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>

        {/* ---- right: interactive picture ---- */}
        {/* on phones the box grows with the card (big text sizes need more room); from sm up it is a fixed size */}
        <div onMouseMove={onMove} onMouseLeave={onLeave} className="relative mx-auto w-full max-w-[520px] pt-16 pb-28 sm:h-[540px] sm:py-0">
          <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-secondary via-[#d4e4d3] dark:via-[#2b4234] to-primary/50 shadow-xl">
            {/* dot pattern */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-40"
              style={{ backgroundImage: "radial-gradient(#547c62 1.2px, transparent 1.2px)", backgroundSize: "22px 22px" }}
            />
            <div aria-hidden className="absolute -right-16 -bottom-16 size-64 rounded-full bg-primary/25" />
            {/* heartbeat line */}
            <svg aria-hidden viewBox="0 0 600 120" className="absolute inset-x-0 top-4 h-16 w-full text-forest/40" fill="none">
              <path
                className="animate-ecg"
                d="M0 60 H170 L200 60 L225 15 L255 105 L285 30 L305 60 H600"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* the booking card */}
          <Parallax depth={8} className="relative flex justify-center sm:absolute sm:inset-0 sm:items-center">
            <div className="w-full max-w-[290px] rounded-3xl border bg-card p-5 shadow-2xl">
              <div className="mb-4 flex items-center gap-2 font-serif text-lg text-forest">
                <CalendarDays className="size-5 text-primary" aria-hidden /> Pick a time
              </div>
              <div className="mb-4 grid grid-cols-5 gap-1.5" role="group" aria-label="Choose a day">
                {days.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDay(i)}
                    aria-pressed={day === i}
                    className={cn(
                      "cursor-pointer rounded-xl border py-2 text-center text-[11px] leading-tight transition-all",
                      day === i ? "scale-105 border-primary bg-primary text-primary-foreground shadow-md" : "hover:border-primary hover:bg-secondary",
                    )}
                  >
                    {d.label}
                    <span className="block text-base font-bold">{d.date}</span>
                  </button>
                ))}
              </div>
              <div className="mb-4 grid grid-cols-2 gap-2" role="group" aria-label="Choose a time">
                {TIMES.map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTime(i)}
                    aria-pressed={time === i}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2 py-2 text-xs font-semibold transition-all",
                      time === i ? "border-primary bg-secondary text-forest ring-2 ring-primary/40" : "hover:border-primary hover:bg-secondary/60",
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Button asChild className="h-auto min-h-9 w-full py-2.5 text-center whitespace-normal">
                <Link href="/doctors">
                  Find a doctor for {days[day]?.label ?? "today"}, {TIMES[time]}
                </Link>
              </Button>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">Preview. Real free times are on each doctor&apos;s page.</p>
            </div>
          </Parallax>

          {/* floating badges */}
          <Parallax depth={22} className="absolute top-6 -left-3 sm:-left-8">
            <div className="animate-float flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/avatars/doctor-3.svg" alt="" className="size-9 rounded-full object-cover" />
              <span className="text-sm font-semibold text-forest">Verified doctors</span>
            </div>
          </Parallax>
          <Parallax depth={-18} className="absolute right-0 bottom-6 sm:-right-6">
            <div className="animate-float flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3 shadow-lg [animation-delay:-2s]">
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">
                <ShieldCheck className="size-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-forest">Secure payment</span>
            </div>
          </Parallax>
          <Parallax depth={16} className="absolute bottom-6 left-2 sm:-left-4">
            <div className="animate-float flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3 shadow-lg [animation-delay:-4s]">
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">
                <CalendarCheck className="size-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-forest">Instant confirmation</span>
            </div>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
