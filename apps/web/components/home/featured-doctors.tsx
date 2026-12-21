import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { Reveal } from "@/components/home/reveal";
import { Button } from "@/components/ui/button";
import type { Doctor } from "@/lib/types";

export function FeaturedDoctors({ doctors }: { doctors: Doctor[] }) {
  if (doctors.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
      <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Featured doctors</p>
          <h2 className="font-serif text-4xl text-forest md:text-5xl">Meet experienced specialists</h2>
          <p className="mt-3 text-muted-foreground">Every doctor here has had their license checked by our team.</p>
        </div>
        <Button asChild variant="outline" className="group">
          <Link href="/doctors">
            See all doctors <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </Reveal>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {doctors.map((doctor, i) => (
          <li key={doctor.id}>
            <Reveal delay={i * 100} className="h-full">
              <DoctorCard doctor={doctor} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
