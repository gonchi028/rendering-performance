"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icons";
import type { Message } from "@/data/messages";
import { format } from "date-fns";

export function MessageListContent({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const toggleRead = (id: number) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: !m.read } : m))
    );
  };

  const deleteMessage = (id: number) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Inbox</h3>
        <span className="text-sm text-gray-500">{messages.filter((m) => !m.read).length} unread</span>
      </div>
      <div className="divide-y divide-gray-100">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer ${
              !msg.read ? "bg-blue-50/50" : ""
            }`}
            onClick={() => setSelectedId(selectedId === msg.id ? null : msg.id)}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                  !msg.read ? "bg-blue-600" : "bg-transparent"
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <p className={`text-sm truncate ${!msg.read ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                    {msg.sender}
                  </p>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {format(new Date(msg.date), "MMM d")}
                  </span>
                </div>
                <p className={`text-sm truncate ${!msg.read ? "font-medium text-gray-800" : "text-gray-600"}`}>
                  {msg.subject}
                </p>
                <p className="text-xs text-gray-400 truncate mt-0.5">{msg.snippet}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRead(msg.id);
                  }}
                  className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-600"
                  title={msg.read ? "Mark as unread" : "Mark as read"}
                >
                  <Icon name={msg.read ? "mailOpen" : "eye"} className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMessage(msg.id);
                  }}
                  className="p-1.5 rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-600"
                  title="Delete"
                >
                  <Icon name="trash" className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
