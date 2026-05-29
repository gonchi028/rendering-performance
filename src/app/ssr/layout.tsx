import { AppLayout } from "@/components/layouts/app-layout";
import { SidebarSSRProps } from "@/components/sidebar/sidebar-ssr-props";
import type { SidebarData } from "@/data/sidebar";

export const dynamic = "force-dynamic";

async function fetchSidebar(): Promise<SidebarData> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/sidebar`, { cache: "no-store" });
  return res.json();
}

export default async function SSRLayout({ children }: { children: React.ReactNode }) {
  const sidebarData = await fetchSidebar();
  return (
    <AppLayout
      sidebar={<SidebarSSRProps data={sidebarData} basePath="/ssr" />}
      title="SSR - Server-Side Rendering"
    >
      {children}
    </AppLayout>
  );
}
