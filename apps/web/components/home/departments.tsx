import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEPARTMENTS } from "@wellnest/shared";
import { Reveal } from "@/components/home/reveal";
import { DEPARTMENT_INFO } from "@/lib/departments";

// Soft background colours for the picture area of each card.
const BANDS = ["bg-[#dfeadd] dark:bg-[#233629]", "bg-[#efe6d6] dark:bg-[#35301f]", "bg-[#e3ece6] dark:bg-[#22342c]", "bg-[#f1e9dc] dark:bg-[#352f22]"];

export function Departments() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
      <Reveal className="mb-12 max-w-2xl">
        <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Departments</p>
        <h2 className="font-serif text-4xl text-forest md:text-5xl">Care for every part of you</h2>
        <p className="mt-3 text-muted-foreground">Choose an area and see the verified doctors who work in it.</p>
      </Reveal>
      <ul className="flex flex-wrap justify-center gap-5">
        {DEPARTMENTS.map((name, i) => {
          const { icon: Icon, text } = DEPARTMENT_INFO[name];
          return (
            <li key={name} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]">
              <Reveal delay={i * 70} className="h-full">
                <Link
                  href={`/doctors?department=${encodeURIComponent(name)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-2 hover:border-primary hover:shadow-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {/* picture area: a soft coloured scene with a big faded icon behind a round badge */}
                  <span aria-hidden className={`relative flex h-28 items-center justify-center overflow-hidden ${BANDS[i % BANDS.length]}`}>
                    <span className="absolute -top-8 -right-6 size-28 rounded-full bg-white/40 dark:bg-white/10" />
                    <span className="absolute -bottom-10 -left-8 size-32 rounded-full bg-white/30 dark:bg-white/[0.07]" />
                    <Icon className="absolute right-3 bottom-1 size-24 -rotate-12 text-forest/10 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110" />
                    <span className="relative flex size-16 items-center justify-center rounded-full bg-card text-primary shadow-md transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-8" />
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-xl text-forest">{name}</h3>
                  <p className="mt-1 mb-4 text-sm text-muted-foreground">{text}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    Find doctors <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" aria-hidden />
                  </span>
                  </span>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
