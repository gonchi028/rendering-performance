"use client";

import { useState, useEffect } from "react";
import type { Message } from "@/data/messages";

export function useMessages() {
  const [data, setData] = useState<Message[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/messages")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  return { data, loading };
}
