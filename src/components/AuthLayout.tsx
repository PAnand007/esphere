"use client";

import React from "react";
import Link from "next/link";
import { AcademicCapIcon, ShieldCheckIcon } from "./Icons";

interface AuthLayoutProps {
  children: React.ReactNode;
  activeTab: "login" | "signup";
}

export function AuthLayout({ children, activeTab }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between text-slate-800 antialiased">
      {/* Top Institutional Header Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-700 flex items-center justify-center text-white shrink-0">
              <AcademicCapIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 uppercase">
                ABC Institute of Technology
              </div>
              <div className="text-xs font-semibold text-blue-700">
                COLLEGE ERP PORTAL &bull; <span className="font-normal text-slate-500">Empowering Education Digitally</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="hidden md:inline bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 font-medium">
              Academic Session 2026–2027
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Server Online
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center">
        {/* Main Card Container */}
        <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Card Navigation Tabs */}
          <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-200 text-sm font-medium">
            <Link
              href="/login"
              className={`py-3.5 text-center transition-colors border-b-2 ${
                activeTab === "login"
                  ? "bg-white text-blue-700 border-blue-700 font-bold"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-100/70"
              }`}
            >
              Portal Login
            </Link>
            <Link
              href="/signup"
              className={`py-3.5 text-center transition-colors border-b-2 ${
                activeTab === "signup"
                  ? "bg-white text-blue-700 border-blue-700 font-bold"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-100/70"
              }`}
            >
              New Registration
            </Link>
          </div>

          {/* Form Body */}
          <div className="p-6 sm:p-8">
            {children}
          </div>

          {/* Institutional Blueprint Hints Footer (Matches Wireframe 1.1 Hints) */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 text-xs text-slate-500 flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-blue-600" />
              Role Based Access
            </span>
            <span>&bull;</span>
            <span>JWT Session Security</span>
            <span>&bull;</span>
            <span>Password Encrypted</span>
            <span>&bull;</span>
            <span>256-Bit SSL</span>
          </div>
        </div>

        {/* IT Helpdesk Help Link */}
        <p className="text-center text-xs text-slate-500 mt-5">
          Need assistance or forgot your credentials?{" "}
          <a
            href="#helpdesk"
            onClick={(e) => {
              e.preventDefault();
              alert("Campus IT Support:\nEmail: it-support@abctech.edu | Phone: +91 (080) 2345-6789 (Ext. 204)");
            }}
            className="text-blue-700 font-semibold hover:underline"
          >
            Contact Campus IT Administration
          </a>
        </p>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-3 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>&copy; 2026 ABC Institute of Technology. All rights reserved.</span>
          <span className="text-slate-400">Student &bull; Faculty &bull; Examination &bull; ERP System</span>
        </div>
      </footer>
    </div>
  );
}
