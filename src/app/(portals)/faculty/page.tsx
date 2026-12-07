"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { facultyApi, hodApi } from "@/lib/api";
import { CheckIcon } from "@/components/Icons";

export default function FacultyDashboardPage() {
  const [info, setInfo] = useState<{
    name: string;
    department: string;
    employeeCode: string;
    assignedCourses: string;
    courseCodes: string;
    todayLectures: string;
    pendingAttendance: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const [course, setCourse] = useState("");
  const [submissionType, setSubmissionType] = useState(
    "Lesson Plan & Syllabus"
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    facultyApi
      .getDashboard()
      .then((d) => {
        if (d) {
          setInfo({
            name: d.name,
            department: d.department,
            employeeCode: d.employeeCode,
            assignedCourses: `${String(d.assignedCourses ?? 0).padStart(
              2,
              "0"
            )} Courses`,
            courseCodes: d.courseCodes || "—",
            todayLectures: `${String(d.todayLectures ?? 0).padStart(
              2,
              "0"
            )} Classes`,
            pendingAttendance: `${String(d.pendingAttendance ?? 0).padStart(
              2,
              "0"
            )} Batch`,
          });
        }
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load faculty workspace."
        );
      });
  }, []);

  const handleSubmitApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course.trim()) return;
    setErrorMsg(null);
    setBanner(null);
    setSubmitting(true);
    try {
      const created = await hodApi.createApproval({
        course: course.trim(),
        submissionType,
        faculty: info?.name,
        department: info?.department,
      });
      setCourse("");
      setBanner(
        `Submitted "${created.type || submissionType}" for ${
          created.course
        } to HOD desk.`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not submit approval."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-sm border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            {info ? `Faculty Workspace — ${info.name}` : "Faculty Workspace"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {info
              ? `${info.department} • Employee ID: ${info.employeeCode}`
              : "Loading faculty record..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947]"
          >
            Mark Attendance
          </Link>
          <Link
            href="/faculty/marks"
            className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D]"
          >
            Enter Marks
          </Link>
          <Link
            href="/faculty/profile"
            className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-white text-[#1B365D] rounded-sm hover:border-[#1B365D]"
          >
            Profile &amp; Leaves
          </Link>
        </div>
      </div>

      {banner && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-900 rounded-sm text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-sm border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Assigned Subjects
          </span>
          <div className="text-2xl font-extrabold text-[#141B24] mt-1">
            {info ? info.assignedCourses : "—"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {info ? info.courseCodes : "—"}
          </span>
        </div>
        <div className="bg-white p-5 rounded-sm border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Today&apos;s Lectures
          </span>
          <div className="text-2xl font-extrabold text-[#1B365D] mt-1">
            {info ? info.todayLectures : "—"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Scheduled lecture hours
          </span>
        </div>
        <div className="bg-white p-5 rounded-sm border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Pending Attendance
          </span>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">
            {info ? info.pendingAttendance : "—"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Awaiting daily sync
          </span>
        </div>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-sm border border-[#D9D4CA] space-y-4">
        <div className="pb-3 border-b border-[#ECE9E2]">
          <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
            Submit Academic File to HOD
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Send course syllabus, question paper, or attendance summary for department sign-off.
          </p>
        </div>

        <form
          onSubmit={handleSubmitApproval}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="hod-course-input"
              className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
            >
              Course Code &amp; Name
            </label>
            <input
              id="hod-course-input"
              type="text"
              required
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="CS501 - Operating Systems"
              className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
            />
          </div>
          <div className="sm:col-span-4">
            <label
              htmlFor="hod-type-select"
              className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
            >
              Submission Type
            </label>
            <select
              id="hod-type-select"
              value={submissionType}
              onChange={(e) => setSubmissionType(e.target.value)}
              className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 bg-white text-[#141B24]"
            >
              <option>Lesson Plan &amp; Syllabus</option>
              <option>Mid-Term Question Paper</option>
              <option>Internal Marks Sheet</option>
              <option>Attendance Compliance Report</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Submitting..." : "Send to HOD"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
