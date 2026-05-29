import { AppLayout } from "@/components/layouts/app-layout";
export const dynamic = "force-dynamic";

import { SidebarServer } from "@/components/sidebar/sidebar-server";

export default async function RSCLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLayout
      sidebar={<SidebarServer basePath="/rsc" />}
      title="RSC - React Server Components"
    >
      {children}
    </AppLayout>
  );
}
