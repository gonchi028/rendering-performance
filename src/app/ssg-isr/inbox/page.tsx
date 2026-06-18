import { MessageListContent } from "@/components/content/message-list-content";
import { safeFetch } from "@/lib/isr-fetch";
import { messages as fallbackMessages } from "@/data/messages";
import type { Message } from "@/data/messages";

export const revalidate = 60;

async function fetchMessages(): Promise<Message[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  return safeFetch<Message[]>(
    `${baseUrl}/api/messages`,
    fallbackMessages
  );
}

export default async function ISRInbox() {
  const messages = await fetchMessages();
  return <MessageListContent initialMessages={messages} />;
}
