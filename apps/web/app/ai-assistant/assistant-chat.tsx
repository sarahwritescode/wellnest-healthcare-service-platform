"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, ShieldAlert, Info, SendHorizontal } from "lucide-react";
import { toast } from "sonner";
import { assistantSchema } from "@wellnest/shared";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AssistantResult } from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";

const EXAMPLES = ["I have a headache that will not go away", "My child has a fever and a cough", "I have a skin rash that itches", "My back and knee hurt when I walk", "I have a toothache"];

type Turn = { problem: string; result: AssistantResult };

function Avatar() {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <Bot className="size-5" aria-hidden />
    </span>
  );
}

// One answer from the assistant.
function Answer({ result }: { result: AssistantResult }) {
  const { department, matches, doctors, emergency, understood, alsoConsider } = result;
  const words = matches[0]?.matched ?? [];
  return (
    <div className="space-y-4">
      {emergency && (
        <div role="alert" className="flex gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-900">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p className="text-sm">
            <strong>Some of what you described can be serious.</strong> If it is sudden or severe, call your local emergency number or go to the nearest emergency
            department now. Do not wait for an appointment.
          </p>
        </div>
      )}
      <div className="rounded-2xl rounded-tl-sm border bg-card p-5">
        {understood ? (
          <p>
            This sounds related to <strong className="text-forest">{department}</strong>.{" "}
            <span className="text-sm text-muted-foreground">Words I noticed: {words.join(", ")}.</span>
          </p>
        ) : (
          <p>
            I could not match specific words, so <strong className="text-forest">{department}</strong> is a good first stop. Try describing your symptoms in more detail
            if you like.
          </p>
        )}
        {alsoConsider && (
          <p className="mt-2 text-sm text-muted-foreground">
            You might also consider{" "}
            <Link href={`/doctors?department=${encodeURIComponent(alsoConsider)}`} className="font-semibold text-primary underline">
              {alsoConsider}
            </Link>
            .
          </p>
        )}
      </div>

      {doctors.length > 0 ? (
        <>
          <p className="text-sm font-semibold">Doctors on Wellnest who can help:</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <li key={doctor.id}>
                <DoctorCard doctor={doctor} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">There are no {department} doctors on Wellnest yet.</p>
      )}
      <Button asChild variant="outline" className="group">
        <Link href={`/doctors?department=${encodeURIComponent(department)}`}>
          See all {department} doctors <ArrowRight className="transition-transform group-hover:translate-x-1" />
        </Link>
      </Button>
    </div>
  );
}

export function AssistantChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const ready = useHydrated();
  const endRef = useRef<HTMLDivElement>(null);

  // Scroll to the newest message.
  useEffect(() => {
    if (turns.length > 0 || loading) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, loading]);

  async function ask(problem: string) {
    const parsed = assistantSchema.safeParse({ problem });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please describe your problem");
      return;
    }
    setError("");
    setLoading(true);
    setText("");
    try {
      const result = await api<AssistantResult>("/assistant", { method: "POST", body: parsed.data });
      setTurns((t) => [...t, { problem: parsed.data.problem, result }]);
    } catch (e) {
      toast.error((e as Error).message);
      setText(problem); // give the text back so nothing is lost
    }
    setLoading(false);
  }

  return (
    <div>
      <p className="mb-6 flex gap-2 rounded-xl bg-secondary p-3 text-sm text-forest">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          This assistant looks for keywords in your message. It is not a doctor and cannot diagnose. What you type is not saved. In an emergency, contact your local
          emergency services.
        </span>
      </p>

      <div className="space-y-6" role="log" aria-live="polite" aria-label="Conversation">
        <div className="flex gap-3">
          <Avatar />
          <div className="rounded-2xl rounded-tl-sm border bg-card p-5">
            <p>Hello! What is bothering you today? Describe it in your own words.</p>
            {turns.length === 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    disabled={loading || !ready}
                    onClick={() => ask(example)}
                    className="cursor-pointer rounded-full border bg-background px-3 py-1.5 text-left text-sm transition hover:border-primary hover:bg-secondary disabled:opacity-50"
                  >
                    {example}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {turns.map((turn, i) => (
          <div key={i} className="animate-word space-y-4">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-foreground break-words">{turn.problem}</p>
            </div>
            <div className="flex gap-3">
              <Avatar />
              <div className="min-w-0 flex-1">
                <Answer result={turn.result} />
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3" role="status" aria-label="Looking for doctors">
            <Avatar />
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border bg-card px-5 py-4">
              {[0, 150, 300].map((delay) => (
                <span key={delay} className="size-2 animate-bounce rounded-full bg-primary/60" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        method="post"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text);
        }}
        className="sticky bottom-4 mt-8 rounded-2xl border bg-card p-3 shadow-lg"
      >
        <label htmlFor="problem" className="sr-only">
          Describe your problem
        </label>
        <textarea
          id="problem"
          rows={2}
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter makes a new line.
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (ready && !loading) void ask(text);
            }
          }}
          placeholder="For example: I have had a headache and feel dizzy for two days"
          aria-invalid={!!error}
          aria-describedby={error ? "problem-error" : undefined}
          className="w-full resize-none rounded-lg bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">{text.length}/500</span>
          <div className="flex items-center gap-3">
            {error && (
              <p id="problem-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {turns.length > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setTurns([])}>
                Clear chat
              </Button>
            )}
            <Button type="submit" disabled={loading || !ready}>
              <SendHorizontal /> Find a doctor
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
