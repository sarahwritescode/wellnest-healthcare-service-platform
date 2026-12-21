import type { Metadata } from "next";
import { AssistantChat } from "./assistant-chat";

export const metadata: Metadata = {
  title: "Health Assistant | Wellnest",
  description: "Describe what is bothering you and get a suggested department and doctors on Wellnest.",
};

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8">
      <div className="mb-8 max-w-2xl">
        <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">Health assistant</p>
        <h1 className="font-serif text-4xl text-forest md:text-5xl">Not sure which doctor to see?</h1>
        <p className="mt-3 text-lg text-muted-foreground">Tell me what is bothering you. I will suggest a department and doctors on Wellnest who can help.</p>
      </div>
      <AssistantChat />
    </div>
  );
}
