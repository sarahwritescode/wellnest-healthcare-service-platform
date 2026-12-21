"use client";

import { useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { contactSchema } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { fieldErrors } from "@/lib/form";

export function ContactForm() {
  const { user } = useAuth();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const ready = useHydrated();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const parsed = contactSchema.safeParse(Object.fromEntries(f));
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setSending(true);
    try {
      await api("/contact", { method: "POST", body: parsed.data });
      toast.success("Message sent. Thank you!");
      setSent(true);
    } catch (error) {
      toast.error((error as Error).message);
    }
    setSending(false);
  }

  if (sent) {
    return (
      <div role="status" className="rounded-2xl border bg-card p-10 text-center">
        <CheckCircle2 className="mx-auto mb-4 size-14 text-primary" aria-hidden />
        <h2 className="font-serif text-2xl text-forest">Thank you!</h2>
        <p className="mt-2 mb-6 text-muted-foreground">Your message has been sent. We will reply by email.</p>
        <Button variant="outline" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    // key: when login finishes, the form is rebuilt so the name and email boxes are filled in.
    <form method="post" key={user?.id ?? "guest"} onSubmit={submit} noValidate className="space-y-5 rounded-2xl border bg-card p-6 md:p-8">
      <h2 className="font-serif text-2xl text-forest">Send a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" name="name" autoComplete="name" defaultValue={user?.name} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={user?.email} error={errors.email} />
      </div>
      <Field label="Subject" name="subject" error={errors.subject} />
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={2000}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className="w-full rounded-lg border bg-card px-3 py-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
        />
        {errors.message && (
          <p id="message-error" className="mt-1 text-sm text-destructive">
            {errors.message}
          </p>
        )}
      </div>
      {/* Trap for spam bots. People never see or reach this box. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" size="lg" disabled={sending || !ready}>
        {sending ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}
