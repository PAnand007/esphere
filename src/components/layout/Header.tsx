"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { UserProfile, UserRole } from "@/types/auth";
import { notificationApi } from "@/lib/api";
import { Bars3Icon, BellIcon } from "@/components/Icons";

interface HeaderProps {
  user: UserProfile;
  onOpenMobile: () => void;
  title?: string;
  subtitle?: string;
}

const ROLE_HEADER_DEFAULTS: Record<UserRole, { title: string; subtitle: string }> = {
  student: { title: "Student Academic Portal", subtitle: "Academic Year 2026–2027" },
  faculty: { title: "Faculty Academic Portal", subtitle: "Academic Year 2026–2027" },
  admin: { title: "College ERP Administration", subtitle: "Institutional Control Panel" },
  hod: { title: "Head of Department Portal", subtitle: "Department Administration" },
  accountant: { title: "Finance & Accounts Portal", subtitle: "Fee Ledger Operations" },
  librarian: { title: "Central Library Portal", subtitle: "Catalog & Circulation" },
};

export function Header({
  user,
  onOpenMobile,
  title,
  subtitle,
}: HeaderProps) {
  const defaults = ROLE_HEADER_DEFAULTS[user.role] || ROLE_HEADER_DEFAULTS.student;
  const resolvedTitle = title || defaults.title;
  const resolvedSubtitle = subtitle || defaults.subtitle;
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState<Array<{ id: number; title: string; time: string; unread: boolean }>>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alertError, setAlertError] = useState<string | null>(null);

  const loadAlerts = useCallback(() => {
    setAlertError(null);
    notificationApi
      .getAll()
      .then((res) => {
        if (Array.isArray(res.items)) setAlerts(res.items);
        setUnreadCount(res.unreadCount ?? 0);
      })
      .catch((err: unknown) => {
        setAlertError(err instanceof Error ? err.message : "Could not load alerts.");
      });
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => loadAlerts());
  }, [loadAlerts]);

  const handleMarkRead = async () => {
    setAlertError(null);
    try {
      const res = await notificationApi.markAllRead();
      if (Array.isArray(res.items)) setAlerts(res.items);
      setUnreadCount(0);
    } catch (err: unknown) {
      setAlertError(err instanceof Error ? err.message : "Could not mark alerts read.");
    }
  };

  return (
    <header className="bg-white border-b border-[#D9D4CA] sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="md:hidden p-1.5 rounded border border-[#D9D4CA] text-slate-700 hover:bg-[#F4F2ED] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Bars3Icon className="w-5 h-5" />
        </button>
        <div>
          <div className="text-xs font-bold text-[#141B24] uppercase tracking-wide">
            {resolvedTitle}
          </div>
          <div className="text-[11px] text-slate-600">{resolvedSubtitle}</div>
        </div>
      </div>

      <div className="flex items-center gap-3 relative">
        <button
          type="button"
          onClick={() => setNotifOpen((prev) => !prev)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#F4F2ED] rounded border border-[#D9D4CA] cursor-pointer"
          aria-label="Mail & Circulars"
        >
          <BellIcon className="w-4 h-4 text-slate-600" />
          <span className="hidden sm:inline">Alerts</span>
          {unreadCount > 0 && (
            <span className="font-mono text-[11px] font-bold text-[#1B365D]">
              ({unreadCount})
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-10 w-80 bg-white border border-[#C9C3B8] rounded z-40 overflow-hidden">
            <div className="px-3.5 py-2.5 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#141B24]">Departmental Alerts</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadAlerts}
                  className="text-[11px] font-semibold text-slate-600 hover:text-[#1B365D] cursor-pointer"
                >
                  Refresh
                </button>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkRead}
                    className="text-[11px] font-semibold text-[#1B365D] underline hover:no-underline cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
            {alertError && (
              <div className="px-3.5 py-2 text-[11px] text-red-800 bg-red-50 border-b border-red-200">
                {alertError}
              </div>
            )}
            <div className="divide-y divide-[#ECE9E2] max-h-72 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="px-3.5 py-4 text-xs text-slate-500 text-center">No pending alerts</div>
              ) : (
                alerts.map((a) => (
                  <div key={a.id} className="px-3.5 py-2.5 text-xs hover:bg-[#F9F8F5]">
                    <div className={a.unread ? "text-[#141B24] font-semibold" : "text-slate-600"}>
                      {a.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono">{a.time}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <Link
          href={`/${user.role}/profile`}
          title="Open account profile and settings"
          className="flex items-center gap-2.5 pl-3 pr-2 py-1 border-l border-[#D9D4CA] rounded-sm hover:bg-[#F9F8F5]"
        >
          <div className="w-8 h-8 rounded-sm bg-[#1B365D] text-white flex items-center justify-center text-xs font-bold">
            {user.initials}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-[#141B24] leading-tight">
              {user.name}
            </div>
            <div className="text-[11px] text-slate-600 font-mono">
              {user.identifier}
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
}
