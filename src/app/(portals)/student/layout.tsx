import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="student"
      headerTitle="Student Records"
      headerSubtitle="Semester 5 • Academic Year 2026–2027"
    >
      {children}
    </PortalShell>
  );
}

