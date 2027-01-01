"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRole, UserProfile } from "@/types/auth";
import { ROLE_NAVIGATION } from "@/config/navigation";
import { authApi, clearAuthToken } from "@/lib/api";
import {
  AcademicCapIcon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
} from "@/components/Icons";

interface SidebarProps {
  role: UserRole;
  user: UserProfile;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  role,
  user,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const navItems = ROLE_NAVIGATION[role] || [];

  useEffect(() => {
    if (!isOpenMobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpenMobile, onCloseMobile]);

  return (
    <>
      {isOpenMobile && (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="fixed inset-0 bg-ink/40 z-40 md:hidden cursor-pointer"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 h-screen bg-rail border-r border-line text-ink flex flex-col justify-between transition-transform duration-150 md:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="shrink-0">
          <div className="p-4 sm:p-5 border-b border-line flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-accent flex items-center justify-center text-white shrink-0">
                <AcademicCapIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-ink tracking-wide uppercase">
                  ABC Institute
                </div>
                <div className="text-[11px] text-ink-muted">
                  Academic Registry
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden text-ink-muted hover:text-ink p-1 rounded-sm cursor-pointer"
              aria-label="Close navigation"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <Link
            href={`/${role}/profile`}
            onClick={onCloseMobile}
            className="block px-4 py-3 border-b border-line bg-surface-muted hover:bg-surface"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-accent flex items-center justify-center text-white shrink-0 font-bold text-xs">
                {user.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-ink truncate">
                  {user.name}
                </div>
                <div className="text-[11px] text-accent font-mono font-semibold truncate">
                  {user.identifier}
                </div>
              </div>
              <span className="text-[11px] font-semibold text-accent shrink-0">
                Profile
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onCloseMobile}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between px-3 py-2 rounded-sm text-xs border-l-2 ${
                  isActive
                    ? "border-accent bg-surface text-accent font-bold"
                    : "border-transparent text-ink-muted hover:bg-surface/70 hover:text-ink font-medium"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-accent" : "text-ink-muted"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 p-3 border-t border-line space-y-1.5 bg-surface-muted">
          <Link
            href="/login"
            onClick={() => {
              void authApi.logout().catch(() => {});
              clearAuthToken();
            }}
            className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-semibold text-err hover:bg-err/10"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4" />
            <span>Sign Out</span>
          </Link>
          <div className="text-[11px] text-ink-muted px-3">
            Academic Session 2026–27
          </div>
        </div>
      </aside>
    </>
  );
}
