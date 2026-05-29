import { Suspense } from "react";
import { MessageListContent } from "@/components/content/message-list-content";
import { MessagesSkeleton } from "@/components/content/skeletons/skeletons";
import type { Message } from "@/data/messages";

export const dynamic = "force-dynamic";

async function fetchMessages(): Promise<Message[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/messages`, { cache: "no-store" });
  return res.json();
}

async function AsyncMessages() {
  const messages = await fetchMessages();
  return <MessageListContent initialMessages={messages} />;
}

export default function RSCStreamInbox() {
  return (
    <Suspense fallback={<MessagesSkeleton />}>
      <AsyncMessages />
    </Suspense>
  );
}
