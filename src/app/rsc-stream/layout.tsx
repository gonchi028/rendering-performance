import { Suspense } from "react";
import { AppLayout } from "@/components/layouts/app-layout";
import { SidebarServer } from "@/components/sidebar/sidebar-server";
import { SidebarSkeleton } from "@/components/content/skeletons/skeletons";

export const dynamic = "force-dynamic";

export default function RSCStreamLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLayout
      sidebar={
        <Suspense fallback={<SidebarSkeleton />}>
          <SidebarServer basePath="/rsc-stream" />
        </Suspense>
      }
      title="RSC+Stream - Suspense Streaming"
    >
      {children}
    </AppLayout>
  );
}
