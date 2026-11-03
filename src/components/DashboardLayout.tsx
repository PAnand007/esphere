"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AcademicCapIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  CreditCardIcon,
  ChatBubbleLeftRightIcon,
  BellIcon,
  IdentificationIcon,
  DocumentCheckIcon,
  CalendarIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  UserIcon,
} from "./Icons";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: ChartBarIcon },
    { label: "Attendance", href: "#attendance", icon: ClipboardDocumentListIcon },
    { label: "Academics", href: "#academics", icon: AcademicCapIcon },
    { label: "Examination", href: "#exam", icon: DocumentCheckIcon },
    { label: "Fees", href: "#fees", icon: CreditCardIcon },
    { label: "Messages", href: "#messages", icon: ChatBubbleLeftRightIcon, badge: "3" },
    { label: "Notices", href: "#notices", icon: BellIcon, badge: "New" },
    { label: "ID Card", href: "#idcard", icon: IdentificationIcon },
    { label: "Certificates", href: "#certificates", icon: DocumentCheckIcon },
    { label: "Calendar", href: "#calendar", icon: CalendarIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-800 antialiased">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
        />
      )}

      {/* Left Sidebar (Desktop Fixed, Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:inset-auto ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Institution & Portal Brand Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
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
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Student Profile Quick Glance (Matches Wireframe 1.2) */}
          <div className="p-4 mx-3 my-3 bg-slate-800/80 rounded-lg border border-slate-700/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shrink-0 font-bold text-sm">
                RS
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">
                  Rahul Sharma
                </div>
                <div className="text-[11px] text-blue-400 font-medium truncate">
                  21CS1005
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  B.Tech CSE &bull; 3rd Year
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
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
        </div>

        {/* Sidebar Footer / Logout */}
        <div className="p-4 border-t border-slate-800 space-y-2">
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

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
            <div>
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Student Academic Portal
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Semester 5 &bull; Academic Year 2026–2027
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Alert Bell */}
            <button
              type="button"
              onClick={() => alert("Recent Notifications:\n1. CS301 Assignment 2 due on 15 Nov\n2. Mid-Sem Exam Hall Seating released\n3. Library books due in 3 days")}
              className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition"
              aria-label="Notifications"
            >
              <BellIcon className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white"></span>
            </button>

            {/* Profile Avatar Pill */}
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                RS
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  Rahul Sharma
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  Roll: 21CS1005
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

