"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DEPARTMENTS, doctorProfileSchema } from "@wellnest/shared";
import { Field } from "@/components/auth/field";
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

  useEffect(() => {
    api<{ profile: OwnProfile }>("/doctors/me")
      .then((d) => setProfile(d.profile))
      .catch((e) => (e instanceof ApiError && e.status === 404 ? setProfile(null) : setFailed(true)));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    // An empty optional box must be left out, otherwise "" would be checked as a link.
    const text = (name: string) => String(f.get(name) ?? "").trim() || undefined;

    const parsed = doctorProfileSchema.safeParse({
      department: f.get("department"),
      city: text("city") ?? "",
      consultationFee: Number(f.get("consultationFee")),
      experienceYears: Number(f.get("experienceYears")),
      qualifications: text("qualifications") ?? "",
      licenseNumber: text("licenseNumber") ?? "",
      licenseDocumentUrl: text("licenseDocumentUrl"),
      clinicName: text("clinicName"),
      bio: text("bio"),
      imageUrl: text("imageUrl"),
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

  return (
    <form onSubmit={save} noValidate className="max-w-2xl space-y-5 rounded-2xl border bg-card p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-serif text-2xl text-forest">Professional profile</h2>
        {profile && <StatusBadge status={profile.status} />}
      </div>
      {profile && (
        <p className="text-sm text-muted-foreground">
          If you change your license number or license document, an admin has to approve your profile again.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Department
          <select name="department" defaultValue={profile?.department ?? DEPARTMENTS[0]} className={`${boxClass} mt-1.5 h-12`}>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <Field label="City" name="city" defaultValue={profile?.city} error={errors.city} />
        <Field label="Consultation fee ($)" name="consultationFee" type="number" min={1} defaultValue={profile?.consultationFee} error={errors.consultationFee} />
        <Field label="Years of experience" name="experienceYears" type="number" min={0} defaultValue={profile?.experienceYears} error={errors.experienceYears} />
      </div>
      <Field label="Qualifications" name="qualifications" placeholder="e.g. MBBS, FCPS" defaultValue={profile?.qualifications} error={errors.qualifications} />
      <Field label="License number" name="licenseNumber" defaultValue={profile?.licenseNumber} error={errors.licenseNumber} />
      <Field
        label="License document link (optional)"
        name="licenseDocumentUrl"
        placeholder="https://..."
        defaultValue={profile?.licenseDocumentUrl}
        error={errors.licenseDocumentUrl}
      />
      <Field label="Clinic name (optional)" name="clinicName" defaultValue={profile?.clinicName} error={errors.clinicName} />
      <Field label="Photo link (optional)" name="imageUrl" placeholder="https://..." defaultValue={profile?.imageUrl} error={errors.imageUrl} />
      <div>
        <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">
          About you (optional)
        </label>
        <textarea id="bio" name="bio" rows={4} maxLength={1000} defaultValue={profile?.bio} className={`${boxClass} py-3`} />
        {errors.bio && <p className="mt-1 text-sm text-destructive">{errors.bio}</p>}
      </div>

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? "Saving..." : profile ? "Save changes" : "Create profile"}
      </Button>
    </form>
  );
}
