"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRole, UserProfile } from "@/types/auth";
import { ROLE_NAVIGATION } from "@/config/navigation";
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

export function Sidebar({ role, user, isOpenMobile, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const navItems = ROLE_NAVIGATION[role] || [];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Fixed Viewport Height Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 h-screen bg-slate-900 text-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top: Portal Branding & User Profile (Fixed at top of sidebar) */}
        <div className="shrink-0">
          {/* Institution Header */}
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-xs">
                <AcademicCapIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white tracking-wide">
                  COLLEGE ERP
                </div>
                <div className="text-[11px] text-slate-400 font-medium">
                  ABC Inst. of Tech
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden text-slate-400 hover:text-white p-1 rounded-md cursor-pointer"
              aria-label="Close navigation"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile Quick Glance */}
          <div className="p-3 mx-3 my-3 bg-slate-800/80 rounded-lg border border-slate-700/60">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shrink-0 font-bold text-xs">
                {user.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">
                  {user.name}
                </div>
                <div className="text-[11px] text-blue-400 font-mono font-medium truncate">
                  {user.identifier}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Navigation Links (Scrolls internally if screen is short) */}
        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs font-bold"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white text-blue-700"
                        : "bg-blue-900/70 text-blue-300 border border-blue-700/50"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: Sign Out (Fixed at bottom of sidebar) */}
        <div className="shrink-0 p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/login"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-red-300 hover:bg-red-950/40 hover:text-red-200 transition-colors"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4" />
            <span>Sign Out (Logout)</span>
          </Link>
          <div className="text-[10px] text-slate-400 px-3">
            Session: Autumn 2026-27
          </div>
        </div>
      </aside>
    </>
  );
}
