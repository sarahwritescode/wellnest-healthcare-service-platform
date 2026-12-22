"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CITY_SUGGESTIONS, COUNTRY_SUGGESTIONS, DEPARTMENTS, doctorProfileSchema, GENDER_LABELS, GENDERS, LANGUAGE_SUGGESTIONS, QUALIFICATION_SUGGESTIONS,
} from "@wellnest/shared";
import { Field } from "@/components/auth/field";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { ChipsField } from "@/components/forms/chips-field";
import { ComboField } from "@/components/forms/combo-field";
import { UploadField } from "@/components/forms/upload-field";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { fieldErrors } from "@/lib/form";
import type { OwnProfile } from "@/lib/types";

const boxClass = "w-full rounded-lg border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function ProfileForm() {
  const [profile, setProfile] = useState<OwnProfile | null | undefined>(undefined); // undefined = still loading
  const [failed, setFailed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    api<{ profile: OwnProfile }>("/doctors/me")
      .then((d) => {
        setProfile(d.profile);
        setPhoto(d.profile.imageUrl ?? "");
      })
      .catch((e) => (e instanceof ApiError && e.status === 404 ? setProfile(null) : setFailed(true)));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    // An empty optional box must be left out, otherwise "" would be checked as a link.
    const text = (name: string) => String(f.get(name) ?? "").trim() || undefined;

    const list = (name: string) => String(f.get(name) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const parsed = doctorProfileSchema.safeParse({
      department: text("department"),
      gender: f.get("gender") ?? undefined,
      country: text("country") ?? "",
      city: text("city") ?? "",
      consultationFee: Number(f.get("consultationFee")),
      experienceYears: Number(f.get("experienceYears")),
      qualifications: list("qualifications").join(", "),
      languages: list("languages").length ? list("languages") : undefined,
      licenseNumber: text("licenseNumber") ?? "",
      licenseDocumentUrl: text("licenseDocumentUrl"),
      clinicName: text("clinicName") ?? "",
      bio: text("bio"),
      imageUrl: text("imageUrl") ?? "",
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const data = await api<{ profile: OwnProfile }>("/doctors/me", { method: "PUT", body: parsed.data });
      setProfile(data.profile);
      toast.success(data.profile.status === "pending" ? "Profile saved. It is waiting for admin approval." : "Profile saved");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setSaving(false);
  }

  if (failed) return <p role="alert" className="text-destructive">Could not load your profile. Please refresh.</p>;
  if (profile === undefined) return <p role="status" className="text-muted-foreground">Loading...</p>;

  const missing = !!profile && (!profile.gender || !profile.country || !profile.imageUrl || !profile.clinicName);

  return (
    <form
      onSubmit={save}
      // Typing in a box removes the old error under it.
      onInput={(e) => {
        const name = (e.target as HTMLInputElement).name;
        if (name) setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
      }}
      noValidate className="max-w-2xl space-y-8 rounded-2xl border bg-card p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-serif text-2xl text-forest">Professional profile</h2>
        {profile && <StatusBadge status={profile.status} />}
      </div>
      <p className="-mt-5 text-sm text-muted-foreground">
        Fields marked <span className="font-semibold text-destructive">*</span> are required. Patients see this information, so please keep it true.
      </p>
      {missing && (
        <p role="status" className="rounded-lg bg-secondary p-3 text-sm">
          We added a few new details (gender, country, clinic and photo). Please fill them in and save.
        </p>
      )}
      {profile && (
        <p className="text-sm text-muted-foreground">
          If you change your license number or license document, an admin has to approve your profile again.
        </p>
      )}

      <fieldset className="space-y-5">
        <legend className="mb-3 font-serif text-xl text-forest">Your photo</legend>
        <div className="flex flex-wrap items-start gap-5">
          <DoctorPhoto name="Doctor" imageUrl={photo || undefined} className="size-28" />
          <div className="min-w-0 flex-1 basis-64">
            <UploadField
              label="Photo *"
              name="imageUrl"
              defaultValue={profile?.imageUrl}
              error={errors.imageUrl}
              onValueChange={(url) => setPhoto(url.startsWith("https://") ? url : "")}
            />
            <p className="mt-1 text-xs text-muted-foreground">A clear, friendly face photo helps patients trust you.</p>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="mb-3 font-serif text-xl text-forest">About you</legend>
        <ComboField
          label="Type of doctor (department) *"
          name="department"
          options={DEPARTMENTS}
          defaultValue={profile?.department}
          error={errors.department}
          placeholder="Start typing, e.g. Cardio"
        />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Gender *</legend>
          <div className="grid grid-cols-3 gap-3">
            {GENDERS.map((g) => (
              <label
                key={g}
                className="cursor-pointer rounded-lg border p-3 text-center text-sm font-semibold transition-colors has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
              >
                <input type="radio" name="gender" value={g} defaultChecked={profile?.gender === g} className="sr-only" />
                {GENDER_LABELS[g]}
              </label>
            ))}
          </div>
          {errors.gender && <p className="mt-1 text-sm text-destructive">{errors.gender}</p>}
        </fieldset>
        <ChipsField
          label="Qualifications *"
          name="qualifications"
          suggestions={QUALIFICATION_SUGGESTIONS}
          defaultValue={profile?.qualifications}
          error={errors.qualifications}
          placeholder="e.g. MBBS, FCPS (Cardiology)"
          hint="Tap to add a degree, or type your own. Separate with commas."
        />
        <Field label="Years of experience *" name="experienceYears" type="number" min={0} defaultValue={profile?.experienceYears} error={errors.experienceYears} />
        <ChipsField
          label="Languages you speak (optional)"
          name="languages"
          suggestions={LANGUAGE_SUGGESTIONS}
          defaultValue={profile?.languages?.join(", ")}
          error={errors.languages}
          placeholder="e.g. Bengali, English"
        />
        <div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">
            Short introduction (optional)
          </label>
          <textarea id="bio" name="bio" rows={4} maxLength={1000} defaultValue={profile?.bio} className={`${boxClass} py-3`} />
          {errors.bio && <p className="mt-1 text-sm text-destructive">{errors.bio}</p>}
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="mb-3 font-serif text-xl text-forest">Where you practise</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <ComboField label="Country *" name="country" options={COUNTRY_SUGGESTIONS} defaultValue={profile?.country} error={errors.country} placeholder="e.g. Bangladesh" />
          <ComboField label="City *" name="city" options={CITY_SUGGESTIONS} defaultValue={profile?.city} error={errors.city} placeholder="e.g. Dhaka" />
        </div>
        <Field label="Clinic or hospital *" name="clinicName" defaultValue={profile?.clinicName} error={errors.clinicName} placeholder="e.g. Greenview Heart Centre" />
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="mb-3 font-serif text-xl text-forest">License and fee</legend>
        <Field label="License number *" name="licenseNumber" defaultValue={profile?.licenseNumber} error={errors.licenseNumber} />
        <UploadField label="License document, photo or scan (optional)" name="licenseDocumentUrl" defaultValue={profile?.licenseDocumentUrl} error={errors.licenseDocumentUrl} />
        <Field label="Consultation fee ($) *" name="consultationFee" type="number" min={1} defaultValue={profile?.consultationFee} error={errors.consultationFee} />
      </fieldset>

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? "Saving..." : profile ? "Save changes" : "Create profile"}
      </Button>
    </form>
  );
}
