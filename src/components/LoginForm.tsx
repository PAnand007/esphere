"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserRole } from "@/types/auth";
import { UserIcon, LockIcon, EyeIcon, EyeOffIcon, ShieldCheckIcon } from "./Icons";
import { authApi, setAuthToken } from "@/lib/api";

export function LoginForm() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("student");
  const [identifier, setIdentifier] = useState("21CS1005");
  const [password, setPassword] = useState("Student@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const roleConfig: Record<
    UserRole,
    { label: string; placeholder: string; helper: string; demoId: string; demoPass: string }
  > = {
    student: {
      label: "User ID / Roll No.",
      placeholder: "e.g. 21CS1005",
      helper: "Student roll number as listed on your Identity Card",
      demoId: "21CS1005",
      demoPass: "Student@2026",
    },
    faculty: {
      label: "Faculty Employee ID",
      placeholder: "e.g. FAC-204",
      helper: "Departmental faculty identification code",
      demoId: "FAC-204",
      demoPass: "Faculty@2026",
    },
    admin: {
      label: "Admin / Staff ID",
      placeholder: "e.g. ADM-01",
      helper: "Central ERP administrator credentials",
      demoId: "ADM-01",
      demoPass: "Admin@2026",
    },
    hod: {
      label: "HOD Department Code",
      placeholder: "e.g. HOD-CSE-01",
      helper: "Department head executive credentials",
      demoId: "HOD-CSE-01",
      demoPass: "Hod@2026",
    },
    accountant: {
      label: "Accountant / Bursar ID",
      placeholder: "e.g. ACC-OFF-09",
      helper: "Finance and accounts desk identifier",
      demoId: "ACC-OFF-09",
      demoPass: "Accounts@2026",
    },
    librarian: {
      label: "Librarian ID",
      placeholder: "e.g. LIB-HEAD-03",
      helper: "Central repository OPAC operator code",
      demoId: "LIB-HEAD-03",
      demoPass: "Library@2026",
    },
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setIdentifier(roleConfig[newRole].demoId);
    setPassword(roleConfig[newRole].demoPass);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!identifier.trim()) {
      setErrorMsg(`Please enter your ${roleConfig[role].label}.`);
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setIsLoading(true);

    try {
      const emailParam = identifier.includes("@")
        ? identifier
        : `${identifier.toLowerCase()}@abctech.edu`;
      const res = await authApi.login({
        email: emailParam,
        password,
      });
      if (res && res.token) {
        setAuthToken(res.token);
        localStorage.setItem("edusphere_user", JSON.stringify(res));
      }
      setSuccessMsg(
        `Welcome, ${res?.name || identifier}! Secure session initialized for ${role.toUpperCase()} portal.`
      );
      router.push(`/${role}`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Invalid credentials. Please check your ID and password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Title matching Blueprint 1.1 */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Welcome Back !
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Sign in to continue to your academic portal
        </p>
      </div>

      {/* Role Tabs */}
      <div className="mb-5 space-y-2">
        <div className="flex rounded-lg bg-slate-100 p-1 border border-slate-200">
          {(["student", "faculty", "admin"] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRoleChange(r)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all capitalize cursor-pointer ${
                role === r
                  ? "bg-white text-blue-700 shadow-xs border border-slate-200/80 font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Secondary Roles Pills */}
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Other Portals:</span>
          {(["hod", "accountant", "librarian"] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRoleChange(r)}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border transition-all capitalize cursor-pointer ${
                role === r
                  ? "bg-blue-600 text-white border-blue-600 font-bold shadow-xs"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center gap-2">
          <ShieldCheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* User ID / Roll No. */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {roleConfig[role].label}
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <UserIcon className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={roleConfig[role].placeholder}
              className="w-full pl-10 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
            />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {roleConfig[role].helper}
          </span>
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <a
              href="#forgot"
              onClick={(e) => {
                e.preventDefault();
                alert(
                  `Password Reset Instructions:\nPlease visit your college registrar desk or contact admin with ${roleConfig[role].label}: ${identifier}`
                );
              }}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline"
            >
              Forgot Password ?
            </a>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <LockIcon className="w-4 h-4" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? (
                <EyeOffIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Options Row */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
            <span>Remember Me</span>
          </label>
        </div>

        {/* Big Solid Login Button (Matches Wireframe 1.1) */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-3 py-3 px-4 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold tracking-wide rounded-lg shadow-xs hover:shadow transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer uppercase"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <span>Authenticating...</span>
            </>
          ) : (
            <span>LOGIN</span>
          )}
        </button>
      </form>

      {/* Footer link to Admin/Signup */}
      <div className="mt-6 pt-4 border-t border-slate-200 text-center text-xs text-slate-600">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-blue-700 font-semibold hover:underline">
          Register New Account
        </Link>
        {" "}&bull;{" "}
        <a
          href="#contact-admin"
          onClick={(e) => {
            e.preventDefault();
            alert("Contact Administrative Office:\nAdministrative Wing, 1st Floor, Room 102.\nEmail: admin.erp@abctech.edu");
          }}
          className="text-slate-500 hover:text-slate-700 hover:underline"
        >
          Contact Admin
        </a>
      </div>
    </div>
  );
}
