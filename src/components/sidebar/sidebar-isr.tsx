import { SidebarContent } from "@/components/content/sidebar-content";

export const ISR_REVALIDATE_SECONDS = 60;

export async function SidebarISR({ basePath }: { basePath: string }) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/sidebar`, {
    next: { revalidate: ISR_REVALIDATE_SECONDS },
  });
  const data = await res.json();
  return <SidebarContent data={data} basePath={basePath} />;
}
