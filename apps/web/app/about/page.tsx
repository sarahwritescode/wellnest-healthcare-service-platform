import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, Eye, FileCheck2, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { Cta } from "@/components/home/cta";
import { Reveal } from "@/components/home/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us | Wellnest",
  description: "Wellnest connects patients with licensed doctors and makes booking simple, clear and secure.",
};

const VALUES = [
  { icon: UserCheck, title: "Verified doctors", text: "A doctor appears in search only after our team has reviewed their license details." },
  { icon: Eye, title: "Clear and honest", text: "You see the fee, the clinic and the free times before you book. No surprises at checkout." },
  { icon: Lock, title: "Secure by design", text: "Cards are handled by Stripe, passwords are hashed, and every action is checked on the server." },
];

const VERIFY = [
  { icon: FileCheck2, title: "Doctor applies", text: "A doctor creates a profile with a license number and an optional link to their license document." },
  { icon: ClipboardCheck, title: "Admin reviews", text: "An admin checks the details and approves or rejects the profile. Changing the license later means a new review." },
  { icon: ShieldCheck, title: "Patients can book", text: "Only approved doctors show up in search and can receive bookings." },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-secondary blur-3xl" />
        <Reveal className="relative mx-auto max-w-4xl px-5 py-20 text-center md:px-8 md:py-28">
          <p className="mb-3 text-sm font-semibold tracking-wide text-primary uppercase">About Wellnest</p>
          <h1 className="font-serif text-5xl text-forest md:text-7xl">Healthcare that respects your time</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Wellnest connects patients with licensed doctors. You search, choose a free time, pay securely and see your doctor, without phone calls or waiting
            in line to book.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <ul className="grid gap-6 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 120} className="h-full">
                <div className="group h-full rounded-2xl border bg-card p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                  <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                    <Icon className="size-7" aria-hidden />
                  </span>
                  <h2 className="font-serif text-2xl text-forest">{title}</h2>
                  <p className="mt-2 text-muted-foreground">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-secondary/60 py-20">
        <div className="mx-auto max-w-5xl px-5 md:px-8">
          <Reveal className="mb-12 text-center">
            <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Trust</p>
            <h2 className="font-serif text-4xl text-forest md:text-5xl">How we verify doctors</h2>
          </Reveal>
          <ol className="grid gap-8 md:grid-cols-3">
            {VERIFY.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 150} className="text-center">
                  <span className="relative mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                    <Icon className="size-7" aria-hidden />
                    <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-forest text-xs font-bold text-white">{i + 1}</span>
                  </span>
                  <h3 className="font-serif text-xl text-forest">{title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16 text-center md:px-8">
        <Reveal>
          <h2 className="font-serif text-3xl text-forest">A note about this demo</h2>
          <p className="mt-3 text-muted-foreground">
            Wellnest is a demonstration project. The doctors and reviews you see are sample content, and payments run in Stripe&apos;s test mode, so no real money
            is taken. Please do not enter real medical information.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/contact">Questions? Contact us</Link>
          </Button>
        </Reveal>
      </section>

      <Cta />
    </>
  );
}
