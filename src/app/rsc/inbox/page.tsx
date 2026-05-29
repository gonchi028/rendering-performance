import { MessageListContent } from "@/components/content/message-list-content";
import type { Message } from "@/data/messages";

export const dynamic = "force-dynamic";

async function fetchMessages(): Promise<Message[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/messages`, { cache: "no-store" });
  return res.json();
}

export default async function RSCInbox() {
  const messages = await fetchMessages();
  return <MessageListContent initialMessages={messages} />;
}
