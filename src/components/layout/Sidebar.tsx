"use client";

import React from "react";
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

export function Sidebar({ role, user, isOpenMobile, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const navItems = ROLE_NAVIGATION[role] || [];

  return (
    <>
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-[#141B24]/45 z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 h-screen bg-[#EAE6DD] border-r border-[#D5CFC3] text-[#141B24] flex flex-col justify-between transition-transform duration-150 md:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="shrink-0">
          <div className="p-4 sm:p-5 border-b border-[#D5CFC3] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-[#1B365D] flex items-center justify-center text-white shrink-0">
                <AcademicCapIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#141B24] tracking-wide uppercase">
                  ABC Institute
                </div>
                <div className="text-[11px] text-slate-600">Academic Registry</div>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden text-slate-600 hover:text-slate-900 p-1 rounded cursor-pointer"
              aria-label="Close navigation"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <Link
            href={`/${role}/profile`}
            onClick={onCloseMobile}
            className="block px-4 py-3 border-b border-[#D5CFC3] bg-[#F4F1EA] hover:bg-white"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-[#1B365D] flex items-center justify-center text-white shrink-0 font-bold text-xs">
                {user.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#141B24] truncate">
                  {user.name}
                </div>
                <div className="text-[11px] text-[#1B365D] font-mono font-medium truncate">
                  {user.identifier}
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#1B365D] shrink-0">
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
                className={`flex items-center justify-between px-3 py-2 rounded-sm text-xs border-l-2 ${
                  isActive
                    ? "border-[#1B365D] bg-white text-[#1B365D] font-bold"
                    : "border-transparent text-slate-700 hover:bg-[#E1DCD1] hover:text-[#141B24] font-medium"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${isActive ? "text-[#1B365D]" : "text-slate-500"}`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm border ${
                      isActive
                        ? "bg-[#1B365D] text-white border-[#1B365D]"
                        : "bg-white text-slate-700 border-[#D5CFC3]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 p-3 border-t border-[#D5CFC3] space-y-1.5 bg-[#E5E0D5]">
          <Link
            href="/login"
            onClick={() => {
              void authApi.logout().catch(() => {});
              clearAuthToken();
            }}
            className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-semibold text-red-800 hover:bg-red-100/70"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4" />
            <span>Sign Out</span>
          </Link>
          <div className="text-[11px] text-slate-600 px-3">Academic Session 2026–27</div>
        </div>
      </aside>
    </>
  );
}
