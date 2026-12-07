"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserRole } from "@/types/auth";
import { API_BASE_URL, authApi, isNetworkError, setAuthToken } from "@/lib/api";

const subscribeSearch = () => () => {};
const getSearchClient = () => window.location.search;
const getSearchServer = () => "";

type AuthMode = "signin" | "forgot" | "reset";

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
    label: "Roll Number or Email",
    placeholder: "Example: 21CS1005",
    helper: "Enter your roll number or institute email address.",
    demoId: "21CS1005",
    demoPass: "Student@2026",
  },
  faculty: {
    label: "Faculty Code or Email",
    placeholder: "Example: FAC-204",
    helper: "Enter your faculty code or institute email address.",
    demoId: "FAC-204",
    demoPass: "Faculty@2026",
  },
  admin: {
    label: "Administrator ID",
    placeholder: "Example: ADM-01",
    helper: "Enter your registrar or admin ID.",
    demoId: "ADM-01",
    demoPass: "Admin@2026",
  },
  hod: {
    label: "Department Head Code",
    placeholder: "Example: HOD-CSE-01",
    helper: "Enter your department head login code.",
    demoId: "HOD-CSE-01",
    demoPass: "Hod@2026",
  },
  accountant: {
    label: "Accounts Staff ID",
    placeholder: "Example: ACC-OFF-09",
    helper: "Enter your finance counter login ID.",
    demoId: "ACC-OFF-09",
    demoPass: "Accounts@2026",
  },
  librarian: {
    label: "Librarian ID",
    placeholder: "Example: LIB-HEAD-03",
    helper: "Enter your central library login ID.",
    demoId: "LIB-HEAD-03",
    demoPass: "Library@2026",
  },
};

export function LoginForm() {
  const router = useRouter();
  const rawSearch = useSyncExternalStore(
    subscribeSearch,
    getSearchClient,
    getSearchServer
  );
  const urlParams = new URLSearchParams(rawSearch);
  const urlToken = urlParams.get("token") ?? "";
  const urlEmail = urlParams.get("email") ?? "";
  const urlWantsReset = urlParams.get("mode") === "reset" || Boolean(urlToken);

  const [manualMode, setManualMode] = useState<AuthMode | null>(null);
  const mode: AuthMode = manualMode ?? (urlWantsReset ? "reset" : "signin");
  const setMode = (next: AuthMode) => setManualMode(next);

  const [role, setRole] = useState<UserRole>("student");
  const [identifier, setIdentifier] = useState("21CS1005");
  const [password, setPassword] = useState("Student@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [recoveryEmailInput, setRecoveryEmailInput] = useState<string | null>(null);
  const [resetTokenInput, setResetTokenInput] = useState<string | null>(null);
  const recoveryEmail = recoveryEmailInput ?? urlEmail;
  const resetToken = resetTokenInput ?? urlToken;
  const setRecoveryEmail = (val: string) => setRecoveryEmailInput(val);
  const setResetToken = (val: string) => setResetTokenInput(val);

  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setIdentifier(ROLE_CONFIG[newRole].demoId);
    setPassword(ROLE_CONFIG[newRole].demoPass);
    setErrorMsg(null);
    setInfoMsg(null);
    setNeedsVerificationEmail(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setNeedsVerificationEmail(null);

    if (!identifier.trim()) {
      setErrorMsg(`Enter your ${ROLE_CONFIG[role].label}.`);
      return;
    }
    if (!password) {
      setErrorMsg("Enter your password.");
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
      router.push(`/${targetRole}`);
    } catch (err: unknown) {
      if (isNetworkError(err)) {
        setErrorMsg(`Cannot connect to backend server at ${API_BASE_URL}.`);
        return;
      }
      const message =
        err instanceof Error ? err.message : "Wrong user ID or password.";
      setErrorMsg(message);
      if (message.toLowerCase().includes("verify your email")) {
        setNeedsVerificationEmail(emailParam);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!recoveryEmail.trim() || !recoveryEmail.includes("@")) {
      setErrorMsg("Enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword(recoveryEmail.trim().toLowerCase());
      setInfoMsg(res.message);
      setMode("reset");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to send reset instructions."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!resetToken.trim() && (!recoveryEmail.trim() || !resetCode.trim())) {
      setErrorMsg("Enter your email address and 6-digit code, or use a reset link.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg("Use a password with 8 or more characters.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: recoveryEmail.trim().toLowerCase() || undefined,
        token: resetToken.trim() || undefined,
        code: resetCode.trim() || undefined,
        newPassword,
      });
      setInfoMsg(res.message);
      setPassword(newPassword);
      setResetToken("");
      setResetCode("");
      setNewPassword("");
      setMode("signin");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Password reset failed.");
    } finally {
      setIsLoading(false);
    }
  };

  if (mode === "forgot" || mode === "reset") {
    return (
      <div>
        <div className="mb-5">
          <h1 className="text-xl font-bold text-[#141B24] tracking-tight">
            {mode === "forgot" ? "Reset Password" : "Set New Password"}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {mode === "forgot"
              ? "Enter your registered email address to get a reset code."
              : "Enter the 6-digit reset code from your email and choose a new password."}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs">
            {infoMsg}
          </div>
        )}

        {mode === "forgot" ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registered Email Address
              </label>
              <input
                type="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="name@abctech.edu"
                className="erp-input"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
            >
              {isLoading ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            {!resetToken && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="name@abctech.edu"
                    className="erp-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    6-Digit Reset Code
                  </label>
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                    className="erp-input font-mono"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="8 or more characters with one number"
                className="erp-input"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
            >
              {isLoading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-[#D9D4CA] flex items-center justify-between text-xs text-slate-600">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setInfoMsg(null);
              setMode("signin");
            }}
            className="text-[#1B365D] font-semibold underline hover:no-underline cursor-pointer"
          >
            Back to Sign In
          </button>
          {mode === "reset" && (
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="text-slate-700 underline hover:no-underline cursor-pointer"
            >
              Request another code
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#141B24] tracking-tight">
          Sign In
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Select your role and enter your account details.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {PORTAL_ROLES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => handleRoleChange(r)}
            className={`py-1.5 px-2 text-[11px] font-semibold rounded-sm border capitalize cursor-pointer ${
              role === r
                ? "bg-[#1B365D] text-white border-[#1B365D]"
                : "bg-[#F9F8F5] text-slate-700 border-[#D9D4CA] hover:bg-[#EAE6DD]"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs">
          <div>{errorMsg}</div>
          {needsVerificationEmail && (
            <div className="mt-2">
              <Link
                href={`/verify-email?email=${encodeURIComponent(needsVerificationEmail)}`}
                className="font-semibold underline text-red-900"
              >
                Open email verification page
              </Link>
            </div>
          )}
        </div>
      )}

      {infoMsg && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-sm text-xs">
          {infoMsg}
        </div>
      )}

      <form onSubmit={handleSignIn} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {ROLE_CONFIG[role].label}
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={ROLE_CONFIG[role].placeholder}
            className="erp-input"
          />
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
                setInfoMsg(
                  `Sample ${role.toUpperCase()} account: ${ROLE_CONFIG[role].demoId} / ${ROLE_CONFIG[role].demoPass}`
                );
              }}
              className="text-xs font-medium text-[#1B365D] underline hover:no-underline cursor-pointer"
            >
              Sample account
            </button>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="erp-input pr-14"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 px-3 text-[11px] font-semibold text-slate-600 hover:text-[#141B24] cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-[#1B365D] border-slate-300"
            />
            <span>Keep session open</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setInfoMsg(null);
              setMode("forgot");
            }}
            className="text-[#1B365D] font-medium underline hover:no-underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-[#D9D4CA] text-center text-xs text-slate-600">
        Need an account?{" "}
        <Link href="/signup" className="text-[#1B365D] font-semibold underline hover:no-underline">
          Register Account
        </Link>{" "}
        &bull;{" "}
        <Link
          href="/verify-email"
          className="text-slate-700 hover:text-[#141B24] underline"
        >
          Verify Email
        </Link>
      </div>
    </div>
  );
}
