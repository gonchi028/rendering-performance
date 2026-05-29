import { AppLayout } from "@/components/layouts/app-layout";
import { SidebarISR } from "@/components/sidebar/sidebar-isr";

export const dynamic = "force-dynamic";
export const revalidate = 60;

export default function ISRLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLayout
      sidebar={<SidebarISR basePath="/ssg-isr" />}
      title="SSG-ISR - Incremental Static Regeneration"
    >
      {children}
    </AppLayout>
  );
}
