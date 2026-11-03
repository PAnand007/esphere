import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";
import { UserProfile } from "@/types/auth";

const MOCK_HOD_USER: UserProfile = {
  id: "hod-001",
  name: "Dr. R. Ramanujan",
  role: "hod",
  identifier: "HOD-CSE-01",
  department: "Computer Science & Engineering",
  year: "Department Head",
  email: "hod.cse@abctech.edu",
  initials: "RR",
};

export default function HodLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="hod"
      user={MOCK_HOD_USER}
      headerTitle="Head of Department Portal"
      headerSubtitle="Department of Computer Science & Engineering"
    >
      {children}
    </PortalShell>
  );
}

