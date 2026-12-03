"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserRole } from "@/types/auth";
import { UserIcon, LockIcon, EyeIcon, EyeOffIcon, ShieldCheckIcon } from "./Icons";
import {
  authApi,
  getOfflineDemoUsers,
  isNetworkError,
  setAuthToken,
} from "@/lib/api";

const PORTAL_ROLES: readonly UserRole[] = [
  "student",
  "faculty",
  "admin",
  "hod",
  "accountant",
  "librarian",
];

const ROLE_CONFIG: Record<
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

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setIdentifier(ROLE_CONFIG[newRole].demoId);
    setPassword(ROLE_CONFIG[newRole].demoPass);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!identifier.trim()) {
      setErrorMsg(`Please enter your ${ROLE_CONFIG[role].label}.`);
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setIsLoading(true);

    const trimmedId = identifier.trim();
    const emailParam = trimmedId.includes("@")
      ? trimmedId.toLowerCase()
      : `${trimmedId.toLowerCase()}@abctech.edu`;

    try {
      const res = await authApi.login({
        email: emailParam,
        password,
      });
      if (res && res.token) {
        setAuthToken(res.token);
        localStorage.setItem("edusphere_user", JSON.stringify(res));
      }
      const returnedRole = (res?.role || role).toLowerCase() as UserRole;
      const targetRole = PORTAL_ROLES.includes(returnedRole) ? returnedRole : role;
      setSuccessMsg(
        `Welcome, ${res?.name || trimmedId}! Secure session initialized for ${targetRole.toUpperCase()} portal.`
      );
      router.push(`/${targetRole}`);
    } catch (err: unknown) {
      const demo = ROLE_CONFIG[role];
      const expectedDemoEmail = `${demo.demoId.toLowerCase()}@abctech.edu`;

      if (isNetworkError(err)) {
        const registeredMatch = getOfflineDemoUsers().find(
          (u) => u.email === emailParam && u.password === password
        );
        const isBuiltInDemoMatch =
          emailParam === expectedDemoEmail && password === demo.demoPass;

        if (registeredMatch || isBuiltInDemoMatch) {
          const matchedRole = (
            registeredMatch?.role.toLowerCase() || role
          ) as UserRole;
          const targetRole = PORTAL_ROLES.includes(matchedRole) ? matchedRole : role;
          const userPayload = {
            token: "demo-offline-token",
            tokenType: "Bearer",
            userId: 0,
            name: registeredMatch?.name || trimmedId,
            email: emailParam,
            role: targetRole.toUpperCase(),
          };
          setAuthToken(userPayload.token);
          localStorage.setItem("edusphere_user", JSON.stringify(userPayload));
          setSuccessMsg(
            `Offline preview session started for ${targetRole.toUpperCase()} portal (backend unreachable).`
          );
          router.push(`/${targetRole}`);
          return;
        }

        setErrorMsg(
          "Cannot reach backend at http://localhost:8080. Start the backend server, or use the pre-filled demo credentials for offline preview."
        );
        return;
      }

      const message =
        err instanceof Error
          ? err.message
          : "Invalid credentials. Please check your ID and password.";
      const hint =
        emailParam === expectedDemoEmail
          ? " Demo accounts are not pre-seeded in the backend — register first via New Registration."
          : "";
      setErrorMsg(`${message}${hint}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Welcome Back !
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Sign in to continue to your academic portal
        </p>
      </div>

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
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {ROLE_CONFIG[role].label}
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <UserIcon className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={ROLE_CONFIG[role].placeholder}
              className="w-full pl-10 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
            />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {ROLE_CONFIG[role].helper}
          </span>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(
                  `Demo password for ${role.toUpperCase()} (${ROLE_CONFIG[role].demoId}): ${ROLE_CONFIG[role].demoPass} — or contact registrar desk.`
                );
              }}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
            >
              Forgot Password ?
            </button>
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

      <div className="mt-6 pt-4 border-t border-slate-200 text-center text-xs text-slate-600">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-blue-700 font-semibold hover:underline">
          Register New Account
        </Link>
        {" "}&bull;{" "}
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg("Administrative Office: Room 102, 1st Floor • admin.erp@abctech.edu");
          }}
          className="text-slate-500 hover:text-slate-700 hover:underline cursor-pointer"
        >
          Contact Admin
        </button>
      </div>
    </div>
  );
}
