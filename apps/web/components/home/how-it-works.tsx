import { CalendarCheck, CreditCard, Search, Stethoscope } from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const STEPS = [
  { icon: Search, title: "Find a specialist", text: "Filter verified doctors by department and city." },
  { icon: CalendarCheck, title: "Choose a time", text: "Pick a free slot straight from the doctor's calendar." },
  { icon: CreditCard, title: "Pay securely", text: "Pay by card through Stripe. Your slot is confirmed at once." },
  { icon: Stethoscope, title: "Meet your doctor", text: "Visit in person or online, then leave a review." },
];

// id="how-it-works" is what the "How It Works" link in the navbar scrolls to.
export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-secondary/60 py-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">How it works</p>
          <h2 className="font-serif text-4xl text-forest md:text-5xl">Four steps to your appointment</h2>
        </Reveal>
        <div className="relative">
          {/* the line that draws itself behind the icons (desktop only) */}
          <Reveal variant="line" delay={300} className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-0.5 bg-primary/40 lg:block" />
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 150} className="group text-center">
                  <span className="relative mx-auto mb-5 flex size-16 items-center justify-center rounded-full border-4 border-secondary bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:scale-110">
                    <Icon className="size-7" aria-hidden />
                    <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-forest text-xs font-bold text-white">{i + 1}</span>
                  </span>
                  <h3 className="font-serif text-xl text-forest">{title}</h3>
                  <p className="mx-auto mt-2 max-w-[16rem] text-sm text-muted-foreground">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
