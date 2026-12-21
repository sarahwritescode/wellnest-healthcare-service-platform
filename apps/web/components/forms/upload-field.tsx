"use client";

import { useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { uploadImage } from "@/lib/upload-image";

// A picture box: upload a file (stored on ImgBB) or paste a link. Either way the form gets a plain https link in <input name={name}>.
export function UploadField({
  label,
  name,
  defaultValue,
  error,
  onValueChange,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  onValueChange?: (url: string) => void;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  function change(url: string) {
    setValue(url);
    onValueChange?.(url);
  }

  async function picked(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so choosing the same file again still works
    if (!file) return;
    setBusy(true);
    try {
      change(await uploadImage(file));
      toast.success("Picture uploaded. Press Save to keep it.");
    } catch (e) {
      toast.error((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div>
      <Field label={label} name={name} type="url" placeholder="https://... or use the upload button" value={value} onChange={(e) => change(e.target.value)} error={error} />
      <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" aria-label={`${label}: choose a file`} data-upload-for={name} onChange={picked} />
      <Button type="button" variant="outline" size="sm" className="mt-2" disabled={busy} onClick={() => picker.current?.click()}>
        <ImageUp className="size-4" /> {busy ? "Uploading..." : "Upload a picture"}
      </Button>
    </div>
  );
}
