"use client";

import React from "react";
import Link from "next/link";
import { AcademicCapIcon } from "./Icons";

interface AuthLayoutProps {
  children: React.ReactNode;
  activeTab: "login" | "signup" | "verify";
}

export function AuthLayout({ children, activeTab }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F4F2ED] flex flex-col justify-between text-[#141B24]">
      <header className="bg-white border-b border-[#D9D4CA] px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded border border-[#1B365D] bg-[#1B365D] flex items-center justify-center text-white shrink-0">
              <AcademicCapIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-[#141B24] uppercase">
                ABC Institute of Technology
              </div>
              <div className="text-xs text-slate-600">
                Student Records and Campus Administration
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-600 font-medium">
            Session 2026–2027
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:p-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-xl bg-white rounded border border-[#D9D4CA] overflow-hidden">
          <div className="grid grid-cols-3 bg-[#F9F8F5] border-b border-[#D9D4CA] text-xs sm:text-sm">
            <Link
              href="/login"
              className={`py-3 text-center border-b-2 ${
                activeTab === "login"
                  ? "bg-white text-[#1B365D] border-[#1B365D] font-bold"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-[#EFECE5]"
              }`}
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className={`py-3 text-center border-b-2 ${
                activeTab === "signup"
                  ? "bg-white text-[#1B365D] border-[#1B365D] font-bold"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-[#EFECE5]"
              }`}
            >
              Register
            </Link>
            <Link
              href="/verify-email"
              className={`py-3 text-center border-b-2 ${
                activeTab === "verify"
                  ? "bg-white text-[#1B365D] border-[#1B365D] font-bold"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-[#EFECE5]"
              }`}
            >
              Verify Email
            </Link>
          </div>

          <div className="p-6 sm:p-8">{children}</div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-5">
          For manual account help, contact{" "}
          <a
            href="mailto:it-support@abctech.edu"
            className="text-[#1B365D] font-semibold underline hover:no-underline"
          >
            it-support@abctech.edu
          </a>{" "}
          or visit Admin Block Room 102.
        </p>
      </main>

      <footer className="bg-white border-t border-[#D9D4CA] py-3 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>ABC Institute of Technology &bull; Registrar Office</span>
          <span>Autumn Semester 2026–27</span>
        </div>
      </footer>
    </div>
  );
}
