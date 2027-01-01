"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

interface SubjectRow {
  code: string;
  name: string;
  pct: number;
}

export function AttendanceOverview() {
  const [subjectAttendance, setSubjectAttendance] = useState<SubjectRow[]>([]);
  const [overallPct, setOverallPct] = useState(0);
  const [theoryBarPct, setTheoryBarPct] = useState(0);
  const [practicalBarPct, setPracticalBarPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadAttendance() {
      try {
        const data = await studentApi.getAttendance();
        if (Array.isArray(data)) {
          setSubjectAttendance(
            data.map((item) => ({
              code: item.subjectCode,
              name: item.subjectName,
              pct: item.overallPct,
            }))
          );
          if (data.length > 0) {
            setOverallPct(
              Math.round(
                data.reduce((acc, curr) => acc + curr.overallPct, 0) /
                  data.length
              )
            );
            setTheoryBarPct(
              Math.round(
                data.reduce(
                  (acc, curr) => acc + (curr.theoryPct ?? curr.overallPct),
                  0
                ) / data.length
              )
            );
            setPracticalBarPct(
              Math.round(
                data.reduce(
                  (acc, curr) => acc + (curr.practicalPct ?? curr.overallPct),
                  0
                ) / data.length
              )
            );
          }
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load subject attendance."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadAttendance();
  }, []);

  return (
    <div className="erp-panel p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3.5 border-b border-line-subtle">
          <div>
            <h2 className="text-sm font-bold text-ink uppercase tracking-wide">
              Subject Attendance
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Theory and laboratory register (75% minimum for examinations)
            </p>
          </div>
          <span className="font-mono text-lg font-bold text-accent">
            {loaded ? `${overallPct}%` : "—"}
          </span>
        </div>

        <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-line-subtle">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-ink">Theory Lectures</span>
              <span className="text-ink font-mono">
                {loaded ? `${theoryBarPct}%` : "—"}
              </span>
            </div>
            <div className="h-2 w-full bg-surface-muted rounded-xs overflow-hidden">
              <div
                className="h-full bg-accent"
                style={{ width: `${theoryBarPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-ink">Laboratory Sessions</span>
              <span className="text-ink font-mono">
                {loaded ? `${practicalBarPct}%` : "—"}
              </span>
            </div>
            <div className="h-2 w-full bg-surface-muted rounded-xs overflow-hidden">
              <div
                className="h-full bg-ok"
                style={{ width: `${practicalBarPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-2 divide-y divide-line-subtle">
          {errorMsg ? (
            <div role="alert" className="py-4 text-xs text-err text-center font-medium">
              {errorMsg}
            </div>
          ) : subjectAttendance.length === 0 ? (
            <div className="py-4 text-xs text-ink-muted text-center">
              {loaded
                ? "No subject attendance records recorded."
                : "Loading attendance register..."}
            </div>
          ) : (
            subjectAttendance.map((sub) => (
              <div
                key={sub.code}
                className="py-2.5 flex items-center justify-between text-xs"
              >
                <div className="min-w-0 pr-3">
                  <span className="font-mono font-bold text-accent mr-2">
                    {sub.code}
                  </span>
                  <span className="text-ink font-medium">{sub.name}</span>
                </div>
                <span
                  className={`font-mono font-bold shrink-0 ${
                    sub.pct >= 75 ? "text-ok" : "text-warn"
                  }`}
                >
                  {sub.pct}%
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
