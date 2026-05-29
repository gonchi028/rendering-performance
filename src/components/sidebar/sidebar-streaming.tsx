import { Suspense } from "react";
import { SidebarServer } from "./sidebar-server";
import { SidebarSkeleton } from "@/components/content/skeletons/skeletons";

export function SidebarStreaming({ basePath }: { basePath: string }) {
  return (
    <Suspense fallback={<SidebarSkeleton />}>
      <SidebarServer basePath={basePath} />
    </Suspense>
  );
}
