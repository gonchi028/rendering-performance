"use client";

import { useMessages } from "@/components/data-fetching/use-messages";
import { MessageListContent } from "@/components/content/message-list-content";
import { MessagesSkeleton } from "@/components/content/skeletons/skeletons";

export default function CSRInbox() {
  const { data, loading } = useMessages();
  if (loading || !data) return <MessagesSkeleton />;
  return <MessageListContent initialMessages={data} />;
}
