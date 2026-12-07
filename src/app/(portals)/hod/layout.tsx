import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function HodLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="hod"
      headerTitle="Head of Department Portal"
      headerSubtitle="Department of Computer Science & Engineering"
    >
      {children}
    </PortalShell>
  );
}
