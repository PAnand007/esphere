"use client";

import React from "react";
import Link from "next/link";
import { AcademicCapIcon } from "./Icons";

interface AuthLayoutProps {
  children: React.ReactNode;
  activeTab: "login" | "signup" | "verify";
}

const TABS: ReadonlyArray<{
  key: AuthLayoutProps["activeTab"];
  label: string;
  href: string;
}> = [
  { key: "login", label: "Sign In", href: "/login" },
  { key: "signup", label: "Register", href: "/signup" },
  { key: "verify", label: "Verify Email", href: "/verify-email" },
];

export function AuthLayout({ children, activeTab }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-canvas text-ink px-4 py-10 sm:py-14 flex flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-sm bg-accent flex items-center justify-center text-white shrink-0">
              <AcademicCapIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold tracking-wide text-ink uppercase">
                ABC Institute of Technology
              </div>
              <div className="text-xs text-ink-muted">Academic Registry</div>
            </div>
          </div>
          <span className="text-xs font-mono text-ink-muted shrink-0">
            2026–27
          </span>
        </div>

        <main className="erp-ledger">
          <nav
            aria-label="Account actions"
            className="grid grid-cols-3 bg-surface-muted border-b border-line text-xs"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`py-2.5 text-center border-b-2 ${
                    active
                      ? "bg-surface text-accent border-accent font-bold"
                      : "text-ink-muted hover:text-ink border-transparent hover:bg-rail"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-6">{children}</div>
        </main>

        <p className="text-center text-xs text-ink-muted">
          Account support:{" "}
          <a
            href="mailto:it-support@abctech.edu"
            className="text-accent font-semibold underline hover:no-underline"
          >
            it-support@abctech.edu
          </a>{" "}
          &bull; Admin Block Room 102
        </p>
      </div>
    </div>
  );
}
