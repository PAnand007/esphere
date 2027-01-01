"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { facultyApi, hodApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
        err instanceof Error ? err.message : "Could not submit file."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            {info ? info.name : "Faculty Desk"}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {info
              ? `${info.department} • Employee ID: ${info.employeeCode}`
              : "Loading faculty record..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="erp-btn-primary text-xs font-semibold px-3 py-2"
          >
            Mark Attendance
          </Link>
          <Link
            href="/faculty/marks"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2"
          >
            Enter Marks
          </Link>
          <Link
            href="/faculty/profile"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 text-accent"
          >
            Profile &amp; Leaves
          </Link>
        </div>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-3 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        <div className="p-5">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Assigned Subjects
          </span>
          <div className="text-2xl font-bold font-mono text-ink mt-1.5">
            {info ? info.assignedCourses : "—"}
          </div>
          <span className="text-xs text-ink-muted mt-1.5 block">
            {info ? info.courseCodes : "—"}
          </span>
        </div>
        <div className="p-5">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Today&apos;s Lectures
          </span>
          <div className="text-2xl font-bold font-mono text-accent mt-1.5">
            {info ? info.todayLectures : "—"}
          </div>
          <span className="text-xs text-ink-muted mt-1.5 block">
            Scheduled lecture hours
          </span>
        </div>
        <div className="p-5">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Pending Attendance
          </span>
          <div className="text-2xl font-bold font-mono text-warn mt-1.5">
            {info ? info.pendingAttendance : "—"}
          </div>
          <span className="text-xs text-ink-muted mt-1.5 block">
            Awaiting daily entry
          </span>
        </div>
      </div>

      <div className="erp-panel p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-line-subtle">
          <h2 className="text-sm font-bold text-ink uppercase tracking-wide">
            Submit Academic File to HOD
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Send course documents to the department head for approval.
          </p>
        </div>

        <form
          onSubmit={handleSubmitApproval}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="hod-course-input"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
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
              className="erp-input text-xs"
            />
          </div>
          <div className="sm:col-span-4">
            <label
              htmlFor="hod-type-select"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Submission Type
            </label>
            <select
              id="hod-type-select"
              value={submissionType}
              onChange={(e) => setSubmissionType(e.target.value)}
              className="erp-input text-xs"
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
              className="erp-btn-primary w-full px-4 py-2 text-xs font-bold disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Send to HOD"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
