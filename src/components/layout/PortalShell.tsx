"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserRole, UserProfile, MOCK_STUDENT_USER } from "@/types/auth";
import { getAuthToken } from "@/lib/api";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface PortalShellProps {
  role: UserRole;
  user?: UserProfile;
  headerTitle?: string;
  headerSubtitle?: string;
  children: React.ReactNode;
}

export function PortalShell({
  role,
  user = MOCK_STUDENT_USER,
  headerTitle,
  headerSubtitle,
  children,
}: PortalShellProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 antialiased">
      {/* Fixed Full Height (100vh) Sidebar */}
      <Sidebar
        role={role}
        user={user}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Viewport Container (Offset by Sidebar Width on Desktop) */}
      <div className="md:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Sticky Top Header */}
        <Header
          user={user}
          onOpenMobile={() => setMobileMenuOpen(true)}
          title={headerTitle}
          subtitle={headerSubtitle}
        />

        {/* Scrollable Page Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
