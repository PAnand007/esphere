"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout";
import { API_BASE_URL, authApi, isNetworkError } from "@/lib/api";

const subscribeSearch = () => () => {};
const getSearchClient = () => window.location.search;
const getSearchServer = () => "";

export default function VerifyEmailPage() {
  const rawSearch = useSyncExternalStore(
    subscribeSearch,
    getSearchClient,
    getSearchServer
  );
  const params = new URLSearchParams(rawSearch);
  const urlEmail = params.get("email") ?? "";
  const urlToken = params.get("token") ?? "";

  const [emailInput, setEmailInput] = useState<string | null>(null);
  const email = emailInput ?? urlEmail;
  const setEmail = (val: string) => setEmailInput(val);

  const [code, setCode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!urlToken) {
      return;
    }
    let active = true;
    authApi
      .verifyEmail({ token: urlToken })
      .then((res) => {
        if (active) {
          setStatusMsg(res.message);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Verification link failed."
          );
        }
      });
    return () => {
      active = false;
    };
  }, [urlToken]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (!urlToken.trim() && (!email.trim() || !code.trim())) {
      setErrorMsg("Enter your email address and 6-digit verification code.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.verifyEmail({
        email: email.trim().toLowerCase() || undefined,
        code: code.trim() || undefined,
        token: urlToken.trim() || undefined,
      });
      setStatusMsg(res.message);
    } catch (err: unknown) {
      if (isNetworkError(err)) {
        setErrorMsg(`Cannot connect to backend server at ${API_BASE_URL}.`);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Email verification failed."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Enter your email address first.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.resendVerification(email.trim().toLowerCase());
      setStatusMsg(res.message);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not send verification email."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout activeTab="verify">
      <div>
        <div className="mb-5">
          <h1 className="text-xl font-bold text-[#141B24] tracking-tight">
            Verify Email Address
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Enter your email address and the 6-digit code sent to your inbox.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs">
            <div className="font-semibold mb-2">{statusMsg}</div>
            <Link
              href="/login"
              className="inline-block px-3 py-1.5 bg-emerald-800 text-white rounded-sm text-xs font-semibold hover:bg-emerald-900"
            >
              Sign In
            </Link>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@abctech.edu"
              className="erp-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              6-Digit Verification Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="erp-input font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
          >
            {isLoading ? "Checking..." : "Verify Email"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#D9D4CA] flex items-center justify-between text-xs text-slate-600">
          <button
            type="button"
            disabled={isLoading}
            onClick={handleResend}
            className="text-[#1B365D] font-semibold underline hover:no-underline cursor-pointer disabled:opacity-50"
          >
            Send new code
          </button>

          <Link
            href="/login"
            className="text-slate-700 underline hover:no-underline"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
