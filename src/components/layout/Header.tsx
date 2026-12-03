"use client";

import React, { useState } from "react";
import { UserProfile } from "@/types/auth";
import { Bars3Icon, BellIcon } from "@/components/Icons";

interface HeaderProps {
  user: UserProfile;
  onOpenMobile: () => void;
  title?: string;
  subtitle?: string;
}

const DEFAULT_ALERTS = [
  { id: 1, title: "CS301 Assignment 2 due on 15 Nov", time: "2h ago" },
  { id: 2, title: "Mid-Sem Exam Hall Seating released", time: "Yesterday" },
  { id: 3, title: "Library books due in 3 days", time: "2d ago" },
];

export function Header({
  user,
  onOpenMobile,
  title = "Student Academic Portal",
  subtitle = "Semester 5 • Academic Year 2026–2027",
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Bars3Icon className="w-6 h-6" />
        </button>
        <div>
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
            {title}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            {subtitle}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 relative">
        <button
          type="button"
          onClick={() => setNotifOpen((prev) => !prev)}
          className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition"
          aria-label="Notifications"
        >
          <BellIcon className="w-5 h-5" />
          {hasUnread && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white"></span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-11 w-72 bg-white border border-slate-200 rounded-xl shadow-lg z-40 overflow-hidden">
            <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Notifications</span>
              {hasUnread && (
                <button
                  type="button"
                  onClick={() => setHasUnread(false)}
                  className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {DEFAULT_ALERTS.map((a) => (
                <div key={a.id} className="px-3.5 py-2.5 text-xs hover:bg-slate-50">
                  <div className="font-medium text-slate-800">{a.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{a.time}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs font-bold shadow-xs">
            {user.initials}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-slate-900 leading-tight">
              {user.name}
            </div>
            <div className="text-[10px] text-slate-500 font-medium font-mono">
              {user.identifier}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

