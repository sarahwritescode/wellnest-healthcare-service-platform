"use client";

import { Button } from "@/components/ui/button";

// Shown if the page cannot load, for example when the API is not running.
export default function DoctorsError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-serif text-3xl text-forest">We could not load this page</h1>
      <p className="mt-2 mb-6 text-muted-foreground">Please try again in a moment.</p>
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}
