import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function AccountantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="accountant"
      headerTitle="Finance & Accounts Portal"
      headerSubtitle="Bursar Office & Fee Ledger Operations"
    >
      {children}
    </PortalShell>
  );
}
