import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Briefcase, GraduationCap, Languages, MapPin, User } from "lucide-react";
import { AUTH_COOKIE_NAME, GENDER_LABELS } from "@wellnest/shared";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { BookingPanel } from "@/components/booking/booking-panel";
import { serverApi } from "@/lib/server-api";
import type { Doctor, Slot } from "@/lib/types";

// [id] in the folder name means: /doctors/anything shows this page, with that id.
export default async function DoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // A doctor's page is for logged-in users: pass the login cookie on to Express, which checks it.
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const { status, data } = await serverApi(`/doctors/${encodeURIComponent(id)}`, token ? `${AUTH_COOKIE_NAME}=${token}` : undefined);
  if (status === 401 || status === 403) redirect(`/login?next=${encodeURIComponent(`/doctors/${id}`)}`);
  if (status === 404) notFound();
  if (status !== 200) throw new Error("Could not load the doctor");
  const { doctor, slots } = data as { doctor: Doctor; slots: Slot[] };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <Link href="/doctors" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> All specialists
      </Link>
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-2xl border bg-card p-6 md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row">
            <DoctorPhoto name={doctor.user.name} imageUrl={doctor.imageUrl} className="size-32" />
            <div>
              <h1 className="font-serif text-3xl text-forest">{doctor.user.name}</h1>
              <p className="font-semibold text-primary">{doctor.department}</p>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {doctor.gender && (
                  <li className="flex items-center gap-2">
                    <User className="size-4" aria-hidden /> {GENDER_LABELS[doctor.gender]}
                  </li>
                )}
                <li className="flex items-center gap-2">
                  <GraduationCap className="size-4" aria-hidden /> {doctor.qualifications}
                </li>
                <li className="flex items-center gap-2">
                  <Briefcase className="size-4" aria-hidden /> {doctor.experienceYears} years of experience
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="size-4" aria-hidden /> {doctor.clinicName ? `${doctor.clinicName}, ` : ""}
                  {doctor.city}
                  {doctor.country ? `, ${doctor.country}` : ""}
                </li>
                {!!doctor.languages?.length && (
                  <li className="flex items-center gap-2">
                    <Languages className="size-4" aria-hidden /> Speaks {doctor.languages.join(", ")}
                  </li>
                )}
              </ul>
            </div>
          </div>
          {doctor.bio && (
            <>
              <h2 className="mt-8 font-serif text-2xl text-forest">About</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{doctor.bio}</p>
            </>
          )}
          <h2 className="mt-8 font-serif text-2xl text-forest">Consultation fee</h2>
          <p className="mt-2 text-muted-foreground">From ${doctor.consultationFee} per visit. Each time shows its own fee.</p>
        </section>

        <aside className="h-fit rounded-2xl border bg-card p-6">
          <h2 className="mb-4 font-serif text-2xl text-forest">Available times</h2>
          <BookingPanel slots={slots} doctorId={doctor.id} />
        </aside>
      </div>
    </div>
  );
}
