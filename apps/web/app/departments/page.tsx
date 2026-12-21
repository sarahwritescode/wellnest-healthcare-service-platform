import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEPARTMENTS } from "@wellnest/shared";
import { Reveal } from "@/components/home/reveal";
import { Button } from "@/components/ui/button";
import { DEPARTMENT_INFO } from "@/lib/departments";
import { serverApi } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Clinics & Departments | Wellnest",
  description: "Browse Wellnest departments and find verified doctors in cardiology, neurology, pediatrics and more.",
};

// How many approved doctors work in each department. limit=1 because we only need the total.
async function countDoctors(): Promise<Record<string, number | null>> {
  const counts = await Promise.all(
    DEPARTMENTS.map(async (name) => {
      try {
        const { status, data } = await serverApi(`/doctors?department=${encodeURIComponent(name)}&limit=1`);
        return status === 200 ? (data.pagination.total as number) : null;
      } catch {
        return null; // API asleep: we simply leave the number out
      }
    }),
  );
  return Object.fromEntries(DEPARTMENTS.map((name, i) => [name, counts[i] ?? null]));
}

export default async function DepartmentsPage() {
  const counts = await countDoctors();
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
      <Reveal className="mb-12 max-w-2xl">
        <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Clinics &amp; departments</p>
        <h1 className="font-serif text-4xl text-forest md:text-6xl">Find the right kind of care</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Not sure which department you need? Look at the common reasons to visit below, or start with General Medicine.
        </p>
      </Reveal>

      <ul className="grid gap-6 md:grid-cols-2">
        {DEPARTMENTS.map((name, i) => {
          const { icon: Icon, text, reasons } = DEPARTMENT_INFO[name];
          const count = counts[name];
          return (
            <li key={name}>
              <Reveal delay={(i % 2) * 100} className="h-full">
                <article className="group flex h-full flex-col rounded-2xl border bg-card p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary hover:shadow-xl">
                  <div className="mb-5 flex items-center gap-4">
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-8" aria-hidden />
                    </span>
                    <div>
                      <h2 className="font-serif text-2xl text-forest">{name}</h2>
                      {count !== null && (
                        <p className="text-sm font-semibold text-primary">
                          {count === 0 ? "No doctors yet" : `${count} verified doctor${count === 1 ? "" : "s"}`}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-muted-foreground">{text}</p>
                  <p className="mt-5 mb-2 text-sm font-semibold">Common reasons to visit</p>
                  <ul className="flex flex-wrap gap-2">
                    {reasons.map((reason) => (
                      <li key={reason} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-forest">
                        {reason}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="group/btn mt-7 w-fit">
                    <Link href={`/doctors?department=${encodeURIComponent(name)}`}>
                      Browse {name} doctors <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </Button>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>

      <p className="mt-10 text-sm text-muted-foreground">
        This list helps you choose a department. It is not medical advice. In an emergency, contact your local emergency services.
      </p>
    </div>
  );
}
