import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";
import { UserProfile } from "@/types/auth";

const MOCK_FACULTY_USER: UserProfile = {
  id: "fac-102",
  name: "Dr. Anita Verma",
  role: "faculty",
  identifier: "FAC-204",
  department: "Computer Science & Engineering",
  year: "Associate Professor",
  email: "anita.verma@abctech.edu",
  initials: "AV",
};

export default function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="faculty"
      user={MOCK_FACULTY_USER}
      headerTitle="Faculty Academic Portal"
      headerSubtitle="Department of Computer Science & Engineering"
    >
      {children}
    </PortalShell>
  );
}

