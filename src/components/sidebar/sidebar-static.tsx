import { sidebarData } from "@/data/sidebar";
import { SidebarContent } from "@/components/content/sidebar-content";

export function SidebarStatic({ basePath }: { basePath: string }) {
  return <SidebarContent data={sidebarData} basePath={basePath} />;
}
