import type { Metadata } from "next";
import { AssistantChat } from "./assistant-chat";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Health Assistant | Wellnest",
  description: "Describe what is bothering you and get a suggested department and doctors on Wellnest.",
};

export default function AssistantPage() {
  return (
    <>
      <PageHeader
        eyebrow="Health assistant"
        title="Not sure which doctor to see?"
        description="Tell me what is bothering you. I will suggest a department and doctors on Wellnest who can help."
      />
      <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
        <AssistantChat />
      </div>
    </>
  );
}
