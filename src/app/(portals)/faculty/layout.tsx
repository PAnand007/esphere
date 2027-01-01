import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="faculty"
      headerTitle="Faculty Workspace"
      headerSubtitle="Department of Computer Science & Engineering"
    >
      {children}
    </PortalShell>
  );
}
