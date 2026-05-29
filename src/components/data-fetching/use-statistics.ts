"use client";

import { useState, useEffect } from "react";
import type { TableData } from "@/data/statistics";

export function useStatistics() {
  const [data, setData] = useState<TableData[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/statistics")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  return { data, loading };
}
