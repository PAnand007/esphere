import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";
import { UserProfile } from "@/types/auth";

const MOCK_ADMIN_USER: UserProfile = {
  id: "adm-001",
  name: "Dr. K. S. Murthy",
  role: "admin",
  identifier: "ADM-004",
  department: "Central Administration",
  year: "Dean of Academic Affairs",
  email: "dean.academics@abctech.edu",
  initials: "KM",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="admin"
      user={MOCK_ADMIN_USER}
      headerTitle="College ERP Central Administration"
      headerSubtitle="Master Academic & Institutional Control Panel"
    >
      {children}
    </PortalShell>
  );
}

