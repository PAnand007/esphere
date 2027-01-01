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
      headerTitle="Central Administration"
      headerSubtitle="Institutional Records & Operations"
    >
      {children}
    </PortalShell>
  );
}
