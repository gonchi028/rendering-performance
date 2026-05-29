import { MessageListContent } from "@/components/content/message-list-content";
import { messages } from "@/data/messages";

export default function SSGInbox() {
  return <MessageListContent initialMessages={messages} />;
}
