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

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [recoveryEmailInput, setRecoveryEmailInput] = useState<string | null>(
    null
  );
  const [resetTokenInput, setResetTokenInput] = useState<string | null>(null);
  const recoveryEmail = recoveryEmailInput ?? urlEmail;
  const resetToken = resetTokenInput ?? urlToken;

  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<
    string | null
  >(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setNeedsVerificationEmail(null);

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      setErrorMsg("Enter your roll number, employee code, or email.");
      return;
    }
    if (!password) {
      setErrorMsg("Enter your password.");
      return;
    }

    setIsLoading(true);
    const emailParam = trimmedId.includes("@")
      ? trimmedId.toLowerCase()
      : `${trimmedId.toLowerCase()}@abctech.edu`;

    try {
      const res = await authApi.login({
        email: emailParam,
        password,
      });
      if (res?.token) {
        setAuthToken(res.token);
        localStorage.setItem("edusphere_user", JSON.stringify(res));
      }
      const returnedRole = (res?.role || "student").toLowerCase() as UserRole;
      const targetRole = PORTAL_ROLES.includes(returnedRole)
        ? returnedRole
        : "student";
      router.push(`/${targetRole}`);
    } catch (err: unknown) {
      if (isNetworkError(err)) {
        setErrorMsg(`Cannot connect to server at ${API_BASE_URL}.`);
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
      const res = await authApi.forgotPassword(
        recoveryEmail.trim().toLowerCase()
      );
      setInfoMsg(res.message);
      setMode("reset");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not send reset code."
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
      setErrorMsg(
        "Enter your email address and 6-digit code, or open a reset link."
      );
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
      setResetTokenInput("");
      setResetCode("");
      setNewPassword("");
      setMode("signin");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Password reset failed."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (mode === "forgot" || mode === "reset") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-bold text-ink tracking-tight">
            {mode === "forgot" ? "Reset Password" : "Set New Password"}
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            {mode === "forgot"
              ? "Enter your registered email address to request a 6-digit code."
              : "Enter the 6-digit code from your email and choose a new password."}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 erp-stamp-err rounded-sm text-xs font-medium"
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="p-3 erp-stamp-ok rounded-sm text-xs font-medium"
          >
            {infoMsg}
          </div>
        )}

        {mode === "forgot" ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="recovery-email"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Registered Email
              </label>
              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmailInput(e.target.value)}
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
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmailInput(e.target.value)}
                    placeholder="name@abctech.edu"
                    className="erp-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reset-code"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    6-Digit Reset Code
                  </label>
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                    className="erp-input font-mono"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                New Password
              </label>
              <input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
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

        <div className="pt-3 border-t border-line flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setInfoMsg(null);
              setMode("signin");
            }}
            className="text-accent font-semibold underline hover:no-underline cursor-pointer"
          >
            Back to Sign In
          </button>
          {mode === "reset" ? (
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="text-ink-muted underline hover:no-underline hover:text-ink cursor-pointer"
            >
              Request another code
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode("reset")}
              className="text-ink-muted underline hover:no-underline hover:text-ink cursor-pointer"
            >
              Already have a code?
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-ink tracking-tight">Sign In</h1>
        <p className="text-xs text-ink-muted mt-1">
          Use your institute ID or email address.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 erp-stamp-err rounded-sm text-xs font-medium"
        >
          <div>{errorMsg}</div>
          {needsVerificationEmail && (
            <div className="mt-2">
              <Link
                href={`/verify-email?email=${encodeURIComponent(
                  needsVerificationEmail
                )}`}
                className="font-semibold underline"
              >
                Open verification page
              </Link>
            </div>
          )}
        </div>
      )}

      {infoMsg && (
        <div
          role="status"
          className="p-3 erp-stamp-ok rounded-sm text-xs font-medium"
        >
          {infoMsg}
        </div>
      )}

      <form onSubmit={handleSignIn} className="space-y-4">
        <div>
          <label
            htmlFor="login-identifier"
            className="block text-xs font-semibold text-ink mb-1.5"
          >
            Roll Number, Staff ID, or Email
          </label>
          <input
            id="login-identifier"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="21CS1005, FAC-204, or name@abctech.edu"
            className="erp-input"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-ink"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setInfoMsg(null);
                setMode("forgot");
              }}
              className="text-xs font-medium text-accent underline hover:no-underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="erp-input pr-14"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 px-3 text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
