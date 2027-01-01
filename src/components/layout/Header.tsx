"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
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

const ROLE_HEADER_DEFAULTS: Record<
  UserRole,
  { title: string; subtitle: string }
> = {
  student: { title: "Student Records", subtitle: "Academic Year 2026–2027" },
  faculty: { title: "Faculty Workspace", subtitle: "Academic Year 2026–2027" },
  admin: { title: "Central Administration", subtitle: "Institute Records" },
  hod: { title: "Head of Department", subtitle: "Department Administration" },
  accountant: { title: "Finance & Accounts", subtitle: "Fee Ledger Operations" },
  librarian: { title: "Central Library", subtitle: "Catalog & Circulation" },
};

export function Header({ user, onOpenMobile, title, subtitle }: HeaderProps) {
  const defaults =
    ROLE_HEADER_DEFAULTS[user.role] || ROLE_HEADER_DEFAULTS.student;
  const resolvedTitle = title || defaults.title;
  const resolvedSubtitle = subtitle || defaults.subtitle;
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState<
    Array<{ id: number; title: string; time: string; unread: boolean }>
  >([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alertError, setAlertError] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const loadAlerts = useCallback(() => {
    setAlertError(null);
    notificationApi
      .getAll()
      .then((res) => {
        if (Array.isArray(res.items)) setAlerts(res.items);
        setUnreadCount(res.unreadCount ?? 0);
      })
      .catch((err: unknown) => {
        setAlertError(
          err instanceof Error ? err.message : "Could not load alerts."
        );
      });
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => loadAlerts());
  }, [loadAlerts]);

  useEffect(() => {
    if (!notifOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [notifOpen]);

  const handleMarkRead = async () => {
    setAlertError(null);
    try {
      const res = await notificationApi.markAllRead();
      if (Array.isArray(res.items)) setAlerts(res.items);
      setUnreadCount(0);
    } catch (err: unknown) {
      setAlertError(
        err instanceof Error ? err.message : "Could not mark alerts read."
      );
    }
  };

  return (
    <header className="bg-surface border-b border-line sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="md:hidden erp-btn-secondary p-1.5"
          aria-label="Open navigation menu"
        >
          <Bars3Icon className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="text-xs font-bold text-ink uppercase tracking-wide truncate">
            {resolvedTitle}
          </div>
          <div className="text-[11px] text-ink-muted truncate">
            {resolvedSubtitle}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 relative" ref={menuContainerRef}>
        <button
          type="button"
          onClick={() => setNotifOpen((prev) => !prev)}
          aria-expanded={notifOpen}
          aria-haspopup="true"
          className="erp-btn-secondary flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold"
          aria-label="Departmental alerts"
        >
          <BellIcon className="w-4 h-4 text-ink-muted" />
          <span className="hidden sm:inline">Alerts</span>
          {unreadCount > 0 && (
            <span className="font-mono text-[11px] font-bold text-accent">
              ({unreadCount})
            </span>
          )}
        </button>

        {notifOpen && (
          <div
            role="region"
            aria-label="Departmental alerts"
            className="absolute right-0 top-10 w-80 bg-surface border border-line rounded-sm z-40 overflow-hidden"
          >
            <div className="px-3.5 py-2.5 bg-surface-muted border-b border-line flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink">
                Departmental Alerts
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadAlerts}
                  className="text-[11px] font-semibold text-ink-muted hover:text-accent cursor-pointer"
                >
                  Refresh
                </button>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleMarkRead()}
                    className="text-[11px] font-semibold text-accent underline hover:no-underline cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
            {alertError && (
              <div
                role="alert"
                className="px-3.5 py-2 text-[11px] erp-stamp-err border-b border-line"
              >
                {alertError}
              </div>
            )}
            <div className="divide-y divide-line-subtle max-h-72 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="px-3.5 py-4 text-xs text-ink-muted text-center">
                  No pending alerts
                </div>
              ) : (
                alerts.map((a) => (
                  <div
                    key={a.id}
                    className="px-3.5 py-2.5 text-xs hover:bg-surface-muted"
                  >
                    <div
                      className={
                        a.unread ? "text-ink font-semibold" : "text-ink-muted"
                      }
                    >
                      {a.title}
                    </div>
                    <div className="text-[11px] text-ink-muted mt-0.5 font-mono">
                      {a.time}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <Link
          href={`/${user.role}/profile`}
          title="Open account profile and settings"
          className="flex items-center gap-2.5 pl-3 pr-2 py-1 border-l border-line rounded-sm hover:bg-surface-muted"
        >
          <div className="w-8 h-8 rounded-sm bg-accent text-white flex items-center justify-center text-xs font-bold shrink-0">
            {user.initials}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-ink leading-tight">
              {user.name}
            </div>
            <div className="text-[11px] text-ink-muted font-mono">
              {user.identifier}
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
}
