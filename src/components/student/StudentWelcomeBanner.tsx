"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { studentApi } from "@/lib/api";

export function StudentWelcomeBanner() {
  const [info, setInfo] = useState<{
    name: string;
    rollNo: string;
    course: string;
    year: string;
    semester: number | string;
    batch: string;
  } | null>(null);
  const [topNotice, setTopNotice] = useState<{
    title: string;
    desc: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [profile, notices] = await Promise.all([
          studentApi.getProfile(),
          studentApi.getNotices().catch(() => []),
        ]);
        if (profile) {
          const yr = profile.currentYear;
          setInfo({
            name: profile.user?.name || profile.rollNo || "Student",
            rollNo: profile.rollNo || "-",
            course: profile.course?.branch
              ? `${profile.course.courseName || ""} (${profile.course.branch})`.trim()
              : profile.course?.courseName || "Enrolled Program",
            year: yr
              ? `${yr}${
                  yr === 1 ? "st" : yr === 2 ? "nd" : yr === 3 ? "rd" : "th"
                } Year`
              : "-",
            semester: profile.currentSemester ?? "-",
            batch: profile.batch || "-",
          });
        }
        if (Array.isArray(notices) && notices.length > 0) {
          setTopNotice({
            title: notices[0].title,
            desc: notices[0].description || "",
          });
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load student profile summary."
        );
      }
    }
    void load();
  }, []);

  return (
    <>
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            {info ? info.name : "Academic Summary"}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {info
              ? `${info.course} • ${info.year}, Semester ${info.semester} • Batch ${info.batch}`
              : "Loading registration record..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="erp-panel-muted px-3.5 py-2 text-xs text-ink-muted">
            Roll Number:{" "}
            <span className="font-mono text-ink font-bold">
              {info ? info.rollNo : "—"}
            </span>
          </div>
          <Link
            href="/student/idcard"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 text-ink"
          >
            ID Card
          </Link>
          <Link
            href="/student/profile"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 text-accent"
          >
            Profile &amp; Leaves
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3.5 erp-stamp-err rounded-sm text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {topNotice && (
        <div className="p-4 erp-stamp-warn rounded-sm border-l-4 flex items-start justify-between gap-4">
          <div className="text-xs">
            <div className="font-bold text-ink">{topNotice.title}</div>
            <div className="text-ink-muted mt-0.5 leading-relaxed">
              {topNotice.desc}
            </div>
          </div>
          <Link
            href="/student/notices"
            className="text-xs font-bold text-accent underline hover:no-underline shrink-0"
          >
            All Notices
          </Link>
        </div>
      )}
    </>
  );
}
