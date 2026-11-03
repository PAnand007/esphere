import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";
import { UserProfile } from "@/types/auth";

const MOCK_LIBRARIAN_USER: UserProfile = {
  id: "lib-001",
  name: "Mrs. Revathi Swaminathan",
  role: "librarian",
  identifier: "LIB-HEAD-03",
  department: "Central Digital Library",
  year: "Chief Librarian",
  email: "library@abctech.edu",
  initials: "RS",
};

export default function LibrarianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="librarian"
      user={MOCK_LIBRARIAN_USER}
      headerTitle="Central Library &amp; Information Centre"
      headerSubtitle="Digital Repository, Book Circulation &amp; Journal Subscriptions"
    >
      {children}
    </PortalShell>
  );
}

