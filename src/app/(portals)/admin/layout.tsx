import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="admin"
      headerTitle="College ERP Central Administration"
      headerSubtitle="Master Academic & Institutional Control Panel"
    >
      {children}
    </PortalShell>
  );
}
