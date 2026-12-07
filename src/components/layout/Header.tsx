"use client";

import React, { useState, useEffect } from "react";
import { UserProfile } from "@/types/auth";
import { notificationApi } from "@/lib/api";
import { Bars3Icon, BellIcon } from "@/components/Icons";

interface HeaderProps {
  user: UserProfile;
  onOpenMobile: () => void;
  title?: string;
  subtitle?: string;
}

export function Header({
  user,
  onOpenMobile,
  title = "Student Academic Portal",
  subtitle = "Semester 5 • Academic Year 2026–2027",
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState<Array<{ id: number; title: string; time: string; unread: boolean }>>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationApi
      .getAll()
      .then((res) => {
        if (Array.isArray(res.items)) setAlerts(res.items);
        setUnreadCount(res.unreadCount ?? 0);
      })
      .catch(() => {
      });
  }, []);

  const handleMarkRead = async () => {
    try {
      const res = await notificationApi.markAllRead();
      if (Array.isArray(res.items)) setAlerts(res.items);
      setUnreadCount(0);
    } catch {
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
            {title}
          </div>
          <div className="text-[11px] text-slate-600">{subtitle}</div>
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
            <div className="px-3.5 py-2.5 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
              <span className="text-xs font-bold text-[#141B24]">Departmental Alerts</span>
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

        <div className="flex items-center gap-2.5 pl-3 border-l border-[#D9D4CA]">
          <div className="w-8 h-8 rounded bg-[#1B365D] text-white flex items-center justify-center text-xs font-bold">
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
        </div>
      </div>
    </header>
  );
}
