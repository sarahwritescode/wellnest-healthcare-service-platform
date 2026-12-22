import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/home/reveal";
import { AvatarStack } from "@/components/home/avatar-stack";
import { Button } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-forest px-8 py-14 text-center text-white md:px-16">
          <div aria-hidden className="animate-float absolute -top-16 -left-16 size-56 rounded-full bg-white/5" />
          <div aria-hidden className="animate-float absolute -right-10 -bottom-20 size-72 rounded-full bg-primary/30 [animation-delay:-3s]" />
          <AvatarStack ids={[1, 3, 6, 9, 2, 8]} size="size-14" ring="ring-forest" className="relative mb-6 justify-center" />
          <h2 className="relative font-serif text-4xl md:text-5xl">Your next appointment is a few clicks away</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80">Create a free account to book, pay and keep track of your visits. Are you a doctor? Join Wellnest and reach new patients.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="group bg-white text-forest hover:bg-secondary">
              <Link href="/register">
                Create free account <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/register?role=doctor">I am a doctor</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
