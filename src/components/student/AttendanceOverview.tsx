"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheckIcon } from "@/components/Icons";
import { studentApi } from "@/lib/api";

const DEFAULT_SUBJECTS = [
  { code: "CS301", name: "Data Structures & Algorithms", attended: 33, total: 40, pct: 82.5 },
  { code: "CS302", name: "Operating Systems", attended: 34, total: 40, pct: 85.0 },
  { code: "CS303", name: "Database Management Systems", attended: 30, total: 38, pct: 78.9 },
  { code: "CS304", name: "Computer Networks", attended: 32, total: 40, pct: 80.0 },
  { code: "CS305", name: "Software Engineering", attended: 32, total: 38, pct: 84.2 },
];

export function AttendanceOverview() {
  const [subjectAttendance, setSubjectAttendance] = useState(DEFAULT_SUBJECTS);
  const [overallPct, setOverallPct] = useState(82);

  useEffect(() => {
    async function loadAttendance() {
      try {
        const data = await studentApi.getAttendance();
        if (data && Array.isArray(data) && data.length > 0) {
          setSubjectAttendance(
            data.map((item) => ({
              code: item.subjectCode,
              name: item.subjectName,
              attended: Math.round((item.overallPct / 100) * 40),
              total: 40,
              pct: item.overallPct,
            }))
          );
          const avg = Math.round(data.reduce((acc, curr) => acc + curr.overallPct, 0) / data.length);
          setOverallPct(avg);
        }
      } catch {
        // Fallback
      }
    }
    loadAttendance();
  }, []);

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Attendance Overview
            </h2>
            <p className="text-xs text-slate-500">
              Subject-wise theory & laboratory attendance for Semester 5
            </p>
          </div>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
            Target: 75% Min.
          </span>
        </div>

        {/* Circular Progress Meter */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-around gap-6">
          <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                className="text-slate-100"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                className="text-blue-600"
                strokeWidth="10"
                strokeDasharray={251.32}
                strokeDashoffset={251.32 * (1 - overallPct / 100)}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-2xl font-extrabold text-slate-900">{overallPct}%</span>
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Overall
              </span>
            </div>
          </div>

          {/* Theory vs Practical Breakdown */}
          <div className="w-full sm:w-60 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Theory Lectures</span>
                <span className="text-slate-900">78%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: "78%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Practical & Labs</span>
                <span className="text-slate-900">86%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: "86%" }} />
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Eligible to appear for final semester examinations.</span>
            </div>
          </div>
        </div>

        {/* Subject Breakdown List */}
        <div className="mt-2 divide-y divide-slate-100 border-t border-slate-100">
          {subjectAttendance.map((sub) => (
            <div key={sub.code} className="py-2.5 flex items-center justify-between text-xs">
              <div className="min-w-0 pr-3">
                <span className="font-mono font-bold text-blue-700 mr-2">{sub.code}</span>
                <span className="text-slate-700 font-medium">{sub.name}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-slate-500 hidden sm:inline">
                  {sub.attended}/{sub.total} classes
                </span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-md ${
                    sub.pct >= 80
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {sub.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

