import { AppLayout } from "@/components/layouts/app-layout";
import { SidebarStatic } from "@/components/sidebar/sidebar-static";

export default function SSGLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLayout
      sidebar={<SidebarStatic basePath="/ssg" />}
      title="SSG - Static Site Generation"
    >
      {children}
    </AppLayout>
  );
}
