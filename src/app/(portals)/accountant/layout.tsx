import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";
import { UserProfile } from "@/types/auth";

const MOCK_ACCOUNTANT_USER: UserProfile = {
  id: "acc-001",
  name: "Mr. Suresh K. Bansal",
  role: "accountant",
  identifier: "ACC-OFF-09",
  department: "Finance & Accounts Section",
  year: "Chief Bursar",
  email: "accounts@abctech.edu",
  initials: "SB",
};

export default function AccountantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="accountant"
      user={MOCK_ACCOUNTANT_USER}
      headerTitle="Finance & Accounts Portal"
      headerSubtitle="Bursar Office & Fee Ledger Operations"
    >
      {children}
    </PortalShell>
  );
}

