"use client";

import { AppLayout } from "@/components/layouts/app-layout";
import { SidebarCSR } from "@/components/sidebar/sidebar-csr";

export default function CSRLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLayout sidebar={<SidebarCSR basePath="/csr" />} title="CSR - Client-Side Rendering">
      {children}
    </AppLayout>
  );
}
