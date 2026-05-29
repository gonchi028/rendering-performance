"use client";

import type { SidebarData } from "@/data/sidebar";
import { SidebarContent } from "@/components/content/sidebar-content";

export function SidebarSSRProps({ data, basePath }: { data: SidebarData; basePath: string }) {
  return <SidebarContent data={data} basePath={basePath} />;
}
