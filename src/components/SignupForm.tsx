"use client";

import React, { useState } from "react";
import Link from "next/link";
import { API_BASE_URL, authApi, isNetworkError, setAuthToken } from "@/lib/api";

type RoleType = "student" | "faculty";

export function SignupForm() {
  const [role, setRole] = useState<RoleType>("student");
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("CSE");
  const [year, setYear] = useState("3");
  const [designation, setDesignation] = useState("Assistant Professor");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setPendingVerifyEmail(null);

    if (!fullName.trim()) {
      setErrorMsg("Enter your full name.");
      return;
    }
    if (!identifier.trim()) {
      setErrorMsg(
        `Enter your ${role === "student" ? "roll number" : "employee code"}.`
      );
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Enter a valid email address.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Enter your phone number.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Use a password with 8 or more characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Confirm password does not match.");
      return;
    }
    if (!termsAccepted) {
      setErrorMsg("Accept the Institute Terms of Use.");
      return;
    }

    setIsLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const res = await authApi.register({
        name: fullName.trim(),
        email: normalizedEmail,
        password,
        role: role.toUpperCase(),
        phone,
        department,
        ...(role === "student"
          ? {
              rollNo: identifier.trim(),
              currentYear: Number(year) || undefined,
            }
          : {
              employeeCode: identifier.trim(),
              designation,
            }),
      });
      if (res?.token) {
        setAuthToken(res.token);
        localStorage.setItem("edusphere_user", JSON.stringify(res));
      }
      if (res?.requiresVerification) {
        setPendingVerifyEmail(normalizedEmail);
        setSuccessMsg(
          `Account created for ${fullName}. Check your email to verify ${normalizedEmail}.`
        );
      } else {
        setSuccessMsg(`Account created for ${fullName} (${identifier}).`);
      }
    } catch (err: unknown) {
      if (isNetworkError(err)) {
        setErrorMsg(`Cannot connect to server at ${API_BASE_URL}.`);
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Account creation failed."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-ink tracking-tight">
          Register Account
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Create a student or faculty account with your institute records.
        </p>
      </div>

      <div
        className="grid grid-cols-2 border border-line rounded-sm overflow-hidden"
        role="group"
        aria-label="Registration role"
      >
        <button
          type="button"
          aria-pressed={role === "student"}
          onClick={() => setRole("student")}
          className={`py-2 text-xs font-semibold cursor-pointer ${
            role === "student"
              ? "bg-accent text-white"
              : "bg-surface-muted text-ink-muted hover:bg-rail hover:text-ink"
          }`}
        >
          Student
        </button>
        <button
          type="button"
          aria-pressed={role === "faculty"}
          onClick={() => setRole("faculty")}
          className={`py-2 text-xs font-semibold cursor-pointer ${
            role === "faculty"
              ? "bg-accent text-white"
              : "bg-surface-muted text-ink-muted hover:bg-rail hover:text-ink"
          }`}
        >
          Faculty
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 erp-stamp-err rounded-sm text-xs font-medium"
        >
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div role="status" className="p-3 erp-stamp-ok rounded-sm text-xs">
          <div className="font-semibold mb-2">{successMsg}</div>
          <div className="flex flex-wrap gap-2">
            {pendingVerifyEmail ? (
              <Link
                href={`/verify-email?email=${encodeURIComponent(
                  pendingVerifyEmail
                )}`}
                className="erp-btn-primary inline-block px-3 py-1.5 text-xs font-semibold"
              >
                Verify Email
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-block px-3 py-1.5 bg-ok text-white rounded-sm text-xs font-semibold"
              >
                Go to Sign In
              </Link>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="signup-name"
            className="block text-xs font-semibold text-ink mb-1"
          >
            Full Name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full name on institute record"
            className="erp-input"
          />
        </div>

        <div>
          <label
            htmlFor="signup-id"
            className="block text-xs font-semibold text-ink mb-1"
          >
            {role === "student" ? "Roll Number" : "Faculty Employee Code"}
          </label>
          <input
            id="signup-id"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
            placeholder={role === "student" ? "21CS1009" : "FAC-408"}
            className="erp-input uppercase font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-semibold text-ink mb-1"
            >
              Institute Email
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@abctech.edu"
              className="erp-input"
            />
          </div>

          <div>
            <label
              htmlFor="signup-phone"
              className="block text-xs font-semibold text-ink mb-1"
            >
              Phone Number
            </label>
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="erp-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="signup-dept"
              className="block text-xs font-semibold text-ink mb-1"
            >
              Department
            </label>
            <select
              id="signup-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="erp-input"
            >
              <option value="CSE">Computer Science &amp; Engg (CSE)</option>
              <option value="IT">Information Technology (IT)</option>
              <option value="ECE">Electronics &amp; Comm (ECE)</option>
              <option value="ME">Mechanical Engineering (ME)</option>
              <option value="CE">Civil Engineering (CE)</option>
              <option value="MBA">Management Studies (MBA)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="signup-year"
              className="block text-xs font-semibold text-ink mb-1"
            >
              {role === "student" ? "Academic Year" : "Designation"}
            </label>
            {role === "student" ? (
              <select
                id="signup-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="erp-input"
              >
                <option value="1">1st Year (Semester 1–2)</option>
                <option value="2">2nd Year (Semester 3–4)</option>
                <option value="3">3rd Year (Semester 5–6)</option>
                <option value="4">4th Year (Semester 7–8)</option>
              </select>
            ) : (
              <select
                id="signup-year"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="erp-input"
              >
                <option value="Professor & HOD">Professor &amp; HOD</option>
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Lab Instructor">Lab Instructor</option>
              </select>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-xs font-semibold text-ink mb-1"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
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

        <div>
          <label
            htmlFor="signup-confirm"
            className="block text-xs font-semibold text-ink mb-1"
          >
            Confirm Password
          </label>
          <input
            id="signup-confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className="erp-input"
          />
        </div>

        <label className="flex items-start gap-2 cursor-pointer text-xs text-ink-muted select-none">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-accent border-line shrink-0"
          />
          <span>I agree to the Institute Policy and Terms of Use.</span>
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
        >
          {isLoading ? "Submitting..." : "Create Account"}
        </button>
      </form>
    </div>
  );
}
