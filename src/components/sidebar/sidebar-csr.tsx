"use client";

import { useSidebar } from "@/components/data-fetching/use-sidebar";
import { SidebarContent } from "@/components/content/sidebar-content";
import { SidebarSkeleton } from "@/components/content/skeletons/skeletons";

export function SidebarCSR({ basePath }: { basePath: string }) {
  const { data, loading } = useSidebar();
  if (loading || !data) return <SidebarSkeleton />;
  return <SidebarContent data={data} basePath={basePath} />;
}
