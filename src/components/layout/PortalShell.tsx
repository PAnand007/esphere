"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserRole, UserProfile, MOCK_STUDENT_USER } from "@/types/auth";
import { getAuthToken, readLocal } from "@/lib/api";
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
  const [activeUser, setActiveUser] = useState<UserProfile>(user);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push("/login");
      return;
    }

    const stored = readLocal<{ name?: string; email?: string; role?: string } | null>(
      "edusphere_user",
      null
    );
    if (stored?.name && stored.role?.toLowerCase() === role) {
      const parts = stored.name.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : stored.name.slice(0, 2).toUpperCase();
      Promise.resolve().then(() =>
        setActiveUser({
          ...user,
          name: stored.name!,
          email: stored.email || user.email,
          initials,
        })
      );
    }
  }, [router, role, user]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 antialiased">
      <Sidebar
        role={role}
        user={activeUser}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="md:pl-64 flex flex-col min-h-screen min-w-0">
        <Header
          user={activeUser}
          onOpenMobile={() => setMobileMenuOpen(true)}
          title={headerTitle}
          subtitle={headerSubtitle}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
