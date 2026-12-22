import Link from "next/link";
import { Briefcase, MapPin } from "lucide-react";
import { GENDER_LABELS } from "@wellnest/shared";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { Button } from "@/components/ui/button";
import type { Doctor } from "@/lib/types";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    // h-full and flex-col keep all cards in a row the same height.
    <article className="flex h-full flex-col rounded-2xl border bg-card p-5 transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex gap-4">
        <DoctorPhoto name={doctor.user.name} imageUrl={doctor.imageUrl} />
        <div className="min-w-0">
          <h2 className="font-serif text-xl text-forest">{doctor.user.name}</h2>
          <p className="text-sm font-semibold text-primary">
            {doctor.department}
            {doctor.gender && <span className="font-normal text-muted-foreground"> · {GENDER_LABELS[doctor.gender]}</span>}
          </p>
          <p className="truncate text-sm text-muted-foreground">{doctor.qualifications}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <Briefcase className="size-4" aria-hidden /> {doctor.experienceYears} years of experience
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-4" aria-hidden /> {doctor.clinicName ? `${doctor.clinicName}, ` : ""}
          {doctor.city}
          {doctor.country ? `, ${doctor.country}` : ""}
        </li>
      </ul>
      <div className="mt-auto flex items-center justify-between pt-5">
        <p>
          <span className="text-lg font-bold">${doctor.consultationFee}</span>
          <span className="text-sm text-muted-foreground"> / visit</span>
        </p>
        <Button asChild size="sm">
          <Link href={`/doctors/${doctor.id}`}>View profile</Link>
        </Button>
      </div>
    </article>
  );
}
