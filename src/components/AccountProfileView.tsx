"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { UserRole } from "@/types/auth";
import {
  authApi,
  studentApi,
  leaveApi,
  setAuthToken,
  LeaveRecord,
  LeaveType,
} from "@/lib/api";
import { CheckIcon } from "@/components/Icons";

interface AccountProfileViewProps {
  role: UserRole;
}

interface MeData {
  userId: number;
  name: string;
  email: string;
  role: string;
  identifier: string;
  department?: string;
  year?: string;
  emailVerified?: boolean;
}

interface StudentProfileSummary {
  rollNo: string;
  courseName: string;
  branch: string;
  batch: string;
  yearLabel: string;
  semesterLabel: string;
}

function isSafeImageUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  return (
    val.startsWith("https://") ||
    val.startsWith("http://") ||
    val.startsWith("/")
  );
}

export function AccountProfileView({ role }: AccountProfileViewProps) {
  const [me, setMe] = useState<MeData | null>(null);
  const [studentSummary, setStudentSummary] =
    useState<StudentProfileSummary | null>(null);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [phoneNo, setPhoneNo] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [address, setAddress] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoBroken, setPhotoBroken] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [leaveType, setLeaveType] = useState<LeaveType>("PERSONAL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaveSaving, setLeaveSaving] = useState(false);

  const [verifying, setVerifying] = useState(false);
  const [refreshingSession, setRefreshingSession] = useState(false);
  const [notice, setNotice] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [meRes, leaveRes, stuRes] = await Promise.all([
        authApi.me(),
        leaveApi.list().catch(() => [] as LeaveRecord[]),
        role === "student"
          ? studentApi.getProfile().catch(() => null)
          : Promise.resolve(null),
      ]);

      setMe(meRes);
      const mine = Array.isArray(leaveRes)
        ? leaveRes.filter((item) => item.applicantUserId === meRes.userId)
        : [];
      setLeaves(mine);

      if (stuRes) {
        const yr = stuRes.currentYear;
        setStudentSummary({
          rollNo: stuRes.rollNo || meRes.identifier || "-",
          courseName: stuRes.course?.courseName || "-",
          branch: stuRes.course?.branch || meRes.department || "-",
          batch: stuRes.batch || "-",
          yearLabel: yr ? `Year ${yr}` : meRes.year || "-",
          semesterLabel: stuRes.currentSemester
            ? `Semester ${stuRes.currentSemester}`
            : "-",
        });
        setPhoneNo(stuRes.phoneNo || "");
        setDateOfBirth(stuRes.dateOfBirth || "");
        setAddress(stuRes.address || "");
        setPhotoUrl(stuRes.photoUrl || "");
        setPhotoBroken(false);
      }
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error ? err.message : "Could not load account profile."
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  const handleSaveStudentProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const cleanedPhoto = photoUrl.trim();
    if (cleanedPhoto && !isSafeImageUrl(cleanedPhoto)) {
      setNotice({
        type: "err",
        text: "Photo URL must start with https://, http://, or /.",
      });
      return;
    }

    setProfileSaving(true);
    try {
      await studentApi.updateProfile({
        phoneNo: phoneNo.trim(),
        dateOfBirth: dateOfBirth.trim(),
        address: address.trim(),
        photoUrl: cleanedPhoto,
      });
      setPhotoBroken(false);
      setNotice({
        type: "ok",
        text: "Saved student contact details.",
      });
    } catch (err: unknown) {
      setNotice({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not save student details.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (newPassword.trim().length < 6) {
      setNotice({
        type: "err",
        text: "Use 6 or more characters for the new password.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({
        type: "err",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await authApi.changePassword({
        currentPassword,
        newPassword,
      });
      if (res.token) {
        setAuthToken(res.token);
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice({
        type: "ok",
        text: "Updated account password and refreshed active session token.",
      });
    } catch (err: unknown) {
      setNotice({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not change password.",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleResendVerification = async () => {
    if (!me?.email) return;
    setNotice(null);
    setVerifying(true);
    try {
      const res = await authApi.resendVerification(me.email);
      setNotice({
        type: "ok",
        text: res.message || "Sent verification email.",
      });
    } catch (err: unknown) {
      setNotice({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not send verification email.",
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleRefreshSession = async () => {
    setNotice(null);
    setRefreshingSession(true);
    try {
      const res = await authApi.refresh();
      if (res.token) {
        setAuthToken(res.token);
      }
      setNotice({
        type: "ok",
        text: "Refreshed active session token.",
      });
    } catch (err: unknown) {
      setNotice({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not refresh session.",
      });
    } finally {
      setRefreshingSession(false);
    }
  };

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!fromDate || !toDate || !reason.trim()) {
      setNotice({
        type: "err",
        text: "Enter start date, end date, and reason.",
      });
      return;
    }
    if (toDate < fromDate) {
      setNotice({
        type: "err",
        text: "End date must be on or after start date.",
      });
      return;
    }

    setLeaveSaving(true);
    try {
      const created = await leaveApi.apply({
        leaveType,
        fromDate,
        toDate,
        reason: reason.trim(),
      });
      setLeaves((prev) => [created, ...prev]);
      setFromDate("");
      setToDate("");
      setReason("");
      setNotice({
        type: "ok",
        text: `Submitted leave request #${created.leaveId}.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not submit leave request.",
      });
    } finally {
      setLeaveSaving(false);
    }
  };

  const initials = me?.name
    ? me.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
    : "--";

  const showPhoto = isSafeImageUrl(photoUrl) && !photoBroken;

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#1B365D] text-white border border-[#D9D4CA] rounded-sm flex items-center justify-center font-bold text-base shrink-0 overflow-hidden">
            {showPhoto ? (
              <Image
                src={photoUrl.trim()}
                alt={me?.name || "Profile photo"}
                width={56}
                height={56}
                unoptimized
                onError={() => setPhotoBroken(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
              {loading ? "Account Profile" : me?.name || "Account Profile"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {loading
                ? "Loading account record..."
                : `${(me?.role || role).toUpperCase()} • ${
                    me?.department || "Institutional Account"
                  } • ID: ${me?.identifier || "-"}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === "student" && (
            <Link
              href="/student/idcard"
              className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D]"
            >
              Open ID Card
            </Link>
          )}
          <button
            type="button"
            onClick={handleRefreshSession}
            disabled={refreshingSession || loading}
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] disabled:opacity-50 cursor-pointer"
          >
            {refreshingSession ? "Refreshing..." : "Refresh Session"}
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-sm border text-xs font-semibold flex items-center gap-2 ${
            notice.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {notice.type === "ok" && (
            <CheckIcon className="w-4 h-4 text-emerald-700 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loadError && (
        <div className="p-3.5 rounded-sm border border-red-200 bg-red-50 text-red-900 text-xs font-semibold">
          {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 erp-panel p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-[#ECE9E2] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
              Identity Record
            </h2>
            <span className="text-xs font-mono text-slate-600">
              {me?.identifier || "-"}
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="erp-panel-muted p-3">
              <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                Full Name
              </dt>
              <dd className="mt-1 font-bold text-[#141B24]">
                {me?.name || "—"}
              </dd>
            </div>
            <div className="erp-panel-muted p-3">
              <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                Account Role
              </dt>
              <dd className="mt-1 font-bold text-[#1B365D]">
                {(me?.role || role).toUpperCase()}
              </dd>
            </div>
            <div className="erp-panel-muted p-3">
              <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                Registered Email
              </dt>
              <dd className="mt-1 font-mono text-[#141B24] break-all">
                {me?.email || "—"}
              </dd>
            </div>
            <div className="erp-panel-muted p-3">
              <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                Email Confirmation
              </dt>
              <dd className="mt-1 flex items-center justify-between gap-2">
                <span className="font-bold text-[#141B24]">
                  {me?.emailVerified === false ? "Unverified" : "Confirmed"}
                </span>
                {me?.emailVerified === false && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={verifying}
                    className="text-[11px] font-semibold text-[#1B365D] underline hover:no-underline cursor-pointer"
                  >
                    {verifying ? "Sending..." : "Send verification email"}
                  </button>
                )}
              </dd>
            </div>
            <div className="erp-panel-muted p-3">
              <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                Department
              </dt>
              <dd className="mt-1 font-semibold text-[#141B24]">
                {studentSummary?.branch || me?.department || "General Administration"}
              </dd>
            </div>
            <div className="erp-panel-muted p-3">
              <dt className="text-[11px] font-semibold text-slate-500 uppercase">
                {role === "student" ? "Program & Term" : "Employee Code"}
              </dt>
              <dd className="mt-1 font-semibold text-[#141B24]">
                {role === "student"
                  ? `${studentSummary?.courseName || "-"} • ${
                      studentSummary?.semesterLabel || "-"
                    }`
                  : me?.identifier || "-"}
              </dd>
            </div>
          </dl>

          {role === "student" && (
            <form
              onSubmit={handleSaveStudentProfile}
              className="pt-4 border-t border-[#ECE9E2] space-y-3 text-xs"
            >
              <h3 className="text-xs font-bold text-[#141B24] uppercase tracking-wide">
                Contact and Photo Record
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                  >
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phoneNo}
                    onChange={(e) => setPhoneNo(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-dob"
                    className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="profile-dob"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-photo-url"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  ID Card Photo URL
                </label>
                <input
                  id="profile-photo-url"
                  type="text"
                  value={photoUrl}
                  onChange={(e) => {
                    setPhotoUrl(e.target.value);
                    setPhotoBroken(false);
                  }}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-address"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  Permanent Address
                </label>
                <textarea
                  id="profile-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter current street address and city"
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={profileSaving || loading}
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] disabled:opacity-50 cursor-pointer"
                >
                  {profileSaving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="lg:col-span-6 erp-panel p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-[#ECE9E2] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
              Password Security
            </h2>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="text-xs font-semibold text-[#1B365D] underline hover:no-underline cursor-pointer"
            >
              {showPasswords ? "Hide" : "Show"}
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label
                htmlFor="current-password"
                className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
              >
                Current Password
              </label>
              <input
                id="current-password"
                type={showPasswords ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
                />
              </div>
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type={showPasswords ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-600">
              Password change revokes older sessions immediately and keeps this browser signed in.
            </p>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={passwordSaving || loading}
                className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] disabled:opacity-50 cursor-pointer"
              >
                {passwordSaving ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="erp-panel overflow-hidden">
        <div className="p-4 sm:p-5 bg-[#F9F8F5] border-b border-[#D9D4CA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
              Leave Requests
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Submit leave applications to the department office and track decision status.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600">
            {leaves.length} total
          </span>
        </div>

        <div className="p-4 sm:p-5 border-b border-[#ECE9E2] bg-white">
          <form
            onSubmit={handleSubmitLeave}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs"
          >
            <div className="md:col-span-2">
              <label
                htmlFor="leave-type"
                className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
              >
                Leave Type
              </label>
              <select
                id="leave-type"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full border border-[#D9D4CA] rounded-sm px-2.5 py-2 bg-white text-[#141B24]"
              >
                <option value="PERSONAL">Personal</option>
                <option value="MEDICAL">Medical</option>
                <option value="DUTY">On Duty</option>
                <option value="ACADEMIC">Academic</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="leave-from"
                className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
              >
                From Date
              </label>
              <input
                id="leave-from"
                type="date"
                required
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border border-[#D9D4CA] rounded-sm px-2.5 py-2 bg-white text-[#141B24]"
              />
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="leave-to"
                className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
              >
                To Date
              </label>
              <input
                id="leave-to"
                type="date"
                required
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full border border-[#D9D4CA] rounded-sm px-2.5 py-2 bg-white text-[#141B24]"
              />
            </div>
            <div className="md:col-span-4">
              <label
                htmlFor="leave-reason"
                className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
              >
                Reason
              </label>
              <input
                id="leave-reason"
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State reason clearly"
                className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={leaveSaving || loading}
                className="w-full px-3 py-2 text-xs font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] disabled:opacity-50 cursor-pointer"
              >
                {leaveSaving ? "Sending..." : "Submit Request"}
              </button>
            </div>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Reviewer Note</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9E2]">
              {leaves.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-slate-500 text-xs"
                  >
                    {loading
                      ? "Loading leave requests..."
                      : "No leave requests submitted."}
                  </td>
                </tr>
              ) : (
                leaves.map((lv) => (
                  <tr key={lv.leaveId} className="hover:bg-[#F9F8F5]">
                    <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">
                      #{lv.leaveId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#141B24]">
                      {lv.leaveType}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {lv.fromDate} to {lv.toDate}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{lv.reason}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {lv.reviewerComment || "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border uppercase tracking-wider ${
                          lv.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : lv.status === "REJECTED"
                            ? "bg-red-50 text-red-800 border-red-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {lv.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
