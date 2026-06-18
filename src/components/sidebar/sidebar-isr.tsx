import { SidebarContent } from "@/components/content/sidebar-content";
import { safeFetch } from "@/lib/isr-fetch";
import { sidebarData } from "@/data/sidebar";
import type { SidebarData } from "@/data/sidebar";

export const ISR_REVALIDATE_SECONDS = 60;

export async function SidebarISR({ basePath }: { basePath: string }) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const data = await safeFetch<SidebarData>(
    `${baseUrl}/api/sidebar`,
    sidebarData
  );
  return <SidebarContent data={data} basePath={basePath} />;
}
