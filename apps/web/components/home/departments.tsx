import Link from "next/link";
import { ArrowRight, Baby, Bone, Brain, HeartPulse, Smile, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import { DEPARTMENTS, type Department } from "@wellnest/shared";
import { Reveal } from "@/components/home/reveal";

const INFO: Record<Department, { icon: LucideIcon; text: string }> = {
  Cardiology: { icon: HeartPulse, text: "Heart health, blood pressure and check-ups." },
  Neurology: { icon: Brain, text: "Headaches, nerves, sleep and memory." },
  Pediatrics: { icon: Baby, text: "Gentle care for babies, children and teens." },
  Dermatology: { icon: Sparkles, text: "Skin, hair and nail concerns." },
  Orthopedics: { icon: Bone, text: "Bones, joints, sports injuries and back pain." },
  Dentistry: { icon: Smile, text: "Cleanings, fillings and a healthy smile." },
  "General Medicine": { icon: Stethoscope, text: "A first stop for everyday health questions." },
};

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
          const { icon: Icon, text } = INFO[name];
          return (
            <li key={name} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]">
              <Reveal delay={i * 70} className="h-full">
                <Link
                  href={`/doctors?department=${encodeURIComponent(name)}`}
                  className="group flex h-full flex-col rounded-2xl border bg-card p-6 transition-all duration-300 hover:-translate-y-2 hover:border-primary hover:shadow-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-7" aria-hidden />
                  </span>
                  <h3 className="font-serif text-xl text-forest">{name}</h3>
                  <p className="mt-1 mb-4 text-sm text-muted-foreground">{text}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    Find doctors <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" aria-hidden />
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
