import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function LibrarianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalShell
      role="librarian"
      headerTitle="Central Library & Information Centre"
      headerSubtitle="Digital Repository, Book Circulation & Journal Subscriptions"
    >
      {children}
    </PortalShell>
  );
}
