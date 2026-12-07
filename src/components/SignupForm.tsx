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
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);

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
      setErrorMsg(`Enter your ${role === "student" ? "roll number" : "employee code"}.`);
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
          ? { rollNo: identifier.trim(), currentYear: Number(year) || undefined }
          : { employeeCode: identifier.trim() }),
      });
      if (res && res.token) {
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
        setErrorMsg(`Cannot connect to backend server at ${API_BASE_URL}.`);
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
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#141B24] tracking-tight">
          Register Account
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Create a student or faculty account with your institute records.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 border border-[#D9D4CA] rounded-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setRole("student")}
          className={`py-2 text-xs font-semibold cursor-pointer ${
            role === "student"
              ? "bg-[#1B365D] text-white"
              : "bg-[#F9F8F5] text-slate-700 hover:bg-[#EAE6DD]"
          }`}
        >
          Student Registration
        </button>
        <button
          type="button"
          onClick={() => setRole("faculty")}
          className={`py-2 text-xs font-semibold cursor-pointer ${
            role === "faculty"
              ? "bg-[#1B365D] text-white"
              : "bg-[#F9F8F5] text-slate-700 hover:bg-[#EAE6DD]"
          }`}
        >
          Faculty Registration
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs">
          <div className="font-semibold mb-2">{successMsg}</div>
          <div className="flex flex-wrap gap-2">
            {pendingVerifyEmail ? (
              <Link
                href={`/verify-email?email=${encodeURIComponent(pendingVerifyEmail)}`}
                className="inline-block px-3 py-1.5 bg-[#1B365D] text-white rounded-sm text-xs font-semibold hover:bg-[#142847]"
              >
                Verify Email
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-block px-3 py-1.5 bg-emerald-800 text-white rounded-sm text-xs font-semibold hover:bg-emerald-900"
              >
                Go to Sign In
              </Link>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Legal Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="As on admission / HR record"
            className="erp-input"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {role === "student" ? "Roll Number / Student ID" : "Faculty Employee Code"}
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value.toUpperCase())}
            placeholder={role === "student" ? "21CS1009" : "FAC-408"}
            className="erp-input uppercase font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Official Email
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
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="erp-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Department / Branch
            </label>
            <select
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
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {role === "student" ? "Academic Year" : "Designation"}
            </label>
            {role === "student" ? (
              <select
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
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="erp-input"
              >
                <option value="prof">Professor &amp; HOD</option>
                <option value="assoc">Associate Professor</option>
                <option value="asst">Assistant Professor</option>
                <option value="lecturer">Lecturer / Lab Instructor</option>
              </select>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Password (minimum 8 characters)
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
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

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Confirm Password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className="erp-input"
          />
        </div>

        <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600 select-none">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#1B365D] border-slate-300 shrink-0"
          />
          <span>
            I agree to the Institute Policy and Terms of Use.
          </span>
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="erp-btn-primary w-full py-2.5 px-4 text-xs font-bold tracking-wide uppercase disabled:opacity-60"
        >
          {isLoading ? "Submitting..." : "Create Account"}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-[#D9D4CA] text-center text-xs text-slate-600">
        Already registered?{" "}
        <Link href="/login" className="text-[#1B365D] font-semibold underline hover:no-underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
