import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";
import { Reveal } from "@/components/home/reveal";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact | Wellnest",
  description: "Send the Wellnest team a message or find our sample office on the map.",
};

// A sample location (central Dhaka) for the demo. Change the numbers to move the map.
const LAT = 23.8103;
const LON = 90.4125;
const MAP_SRC = `https://www.openstreetmap.org/export/embed.html?bbox=${LON - 0.02}%2C${LAT - 0.012}%2C${LON + 0.02}%2C${LAT + 0.012}&layer=mapnik&marker=${LAT}%2C${LON}`;
const MAP_LINK = `https://www.openstreetmap.org/?mlat=${LAT}&mlon=${LON}#map=15/${LAT}/${LON}`;

const DETAILS = [
  { icon: Mail, title: "Email", text: "support@wellnest.example" },
  { icon: Clock, title: "Support hours", text: "Sunday to Thursday, 9:00 AM to 6:00 PM" },
  { icon: MapPin, title: "Sample office", text: "Central Dhaka, Bangladesh" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
      <Reveal className="mb-12 max-w-2xl">
        <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Contact</p>
        <h1 className="font-serif text-4xl text-forest md:text-6xl">We&apos;d love to hear from you</h1>
        <p className="mt-4 text-lg text-muted-foreground">Questions about booking, payments or joining as a doctor? Send us a message and we will reply by email.</p>
      </Reveal>

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <ContactForm />
        </Reveal>

        <Reveal delay={150} className="space-y-6">
          <ul className="space-y-4">
            {DETAILS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 rounded-2xl border bg-card p-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-6" aria-hidden />
                </span>
                <div>
                  <p className="text-sm text-muted-foreground">{title}</p>
                  <p className="font-semibold">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="overflow-hidden rounded-2xl border bg-card">
            <iframe title="Map showing our sample office in central Dhaka" src={MAP_SRC} loading="lazy" className="h-72 w-full border-0" />
            <p className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs text-muted-foreground">
              <span>Sample location for this demo.</span>
              <a href={MAP_LINK} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                View larger map
              </a>
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
