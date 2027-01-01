"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserRole, UserProfile } from "@/types/auth";
import { authApi, clearAuthToken, getAuthToken, readSessionUser } from "@/lib/api";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface PortalShellProps {
  role: UserRole;
  headerTitle?: string;
  headerSubtitle?: string;
  children: React.ReactNode;
}

function toInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "--";
}

export function PortalShell({
  role,
  headerTitle,
  headerSubtitle,
  children,
}: PortalShellProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeUser, setActiveUser] = useState<UserProfile>({
    id: "",
    name: "Loading...",
    role,
    identifier: role.toUpperCase(),
    email: "",
    initials: "--",
  });

  useEffect(() => {
    const onUnauthorized = () => {
      clearAuthToken();
      router.replace("/login");
    };
    window.addEventListener("edusphere:unauthorized", onUnauthorized);

    const token = getAuthToken();
    if (!token) {
      router.push("/login");
      return () => {
        window.removeEventListener("edusphere:unauthorized", onUnauthorized);
      };
    }

    const stored = readSessionUser<{
      userId?: number;
      name?: string;
      email?: string;
      role?: string;
    }>();
    if (stored?.name) {
      Promise.resolve().then(() =>
        setActiveUser({
          id: String(stored.userId ?? ""),
          name: stored.name!,
          role,
          identifier: stored.email || role.toUpperCase(),
          email: stored.email || "",
          initials: toInitials(stored.name!),
        })
      );
    }

    authApi
      .me()
      .then((me) => {
        const accountRole = (me.role || "").toLowerCase() as UserRole;
        const allowedRoles: UserRole[] = [
          "student",
          "faculty",
          "admin",
          "hod",
          "accountant",
          "librarian",
        ];
        if (allowedRoles.includes(accountRole) && accountRole !== role) {
          router.replace(`/${accountRole}`);
          return;
        }
        setActiveUser({
          id: String(me.userId),
          name: me.name,
          role,
          identifier: me.identifier || me.email,
          department: me.department,
          year: me.year,
          email: me.email,
          initials: toInitials(me.name),
        });
      })
      .catch(() => {
        clearAuthToken();
        router.push("/login");
      });

    return () => {
      window.removeEventListener("edusphere:unauthorized", onUnauthorized);
    };
  }, [router, role]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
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
