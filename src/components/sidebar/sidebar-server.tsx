import { sidebarData } from "@/data/sidebar";
import { SidebarContent } from "@/components/content/sidebar-content";

export async function SidebarServer({ basePath }: { basePath: string }) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/sidebar`, { cache: "no-store" });
  const data = await res.json();
  return <SidebarContent data={data} basePath={basePath} />;
}

export async function SidebarServerDirect({ basePath }: { basePath: string }) {
  return <SidebarContent data={sidebarData} basePath={basePath} />;
}
