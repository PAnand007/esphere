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
              Math.round(data.reduce((acc, curr) => acc + curr.overallPct, 0) / data.length)
            );
            setTheoryBarPct(
              Math.round(
                data.reduce((acc, curr) => acc + (curr.theoryPct ?? curr.overallPct), 0) /
                  data.length
              )
            );
            setPracticalBarPct(
              Math.round(
                data.reduce((acc, curr) => acc + (curr.practicalPct ?? curr.overallPct), 0) /
                  data.length
              )
            );
          }
        }
      } catch {
      } finally {
        setLoaded(true);
      }
    }
    loadAttendance();
  }, []);

  return (
    <div className="erp-panel p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3.5 border-b border-[#ECE9E2]">
          <div>
            <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
              Subject Attendance Summary
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Cumulative theory and laboratory register (75% exam eligibility requirement)
            </p>
          </div>
          <span className="font-mono text-lg font-bold text-[#1B365D]">
            {loaded ? `${overallPct}%` : "—"}
          </span>
        </div>

        <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-[#ECE9E2]">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Theory Lectures</span>
              <span className="text-[#141B24] font-mono">{loaded ? `${theoryBarPct}%` : "—"}</span>
            </div>
            <div className="h-2 w-full bg-[#ECE9E2] rounded-xs overflow-hidden">
              <div className="h-full bg-[#1B365D]" style={{ width: `${theoryBarPct}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-700">Laboratory Sessions</span>
              <span className="text-[#141B24] font-mono">{loaded ? `${practicalBarPct}%` : "—"}</span>
            </div>
            <div className="h-2 w-full bg-[#ECE9E2] rounded-xs overflow-hidden">
              <div className="h-full bg-emerald-700" style={{ width: `${practicalBarPct}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-2 divide-y divide-[#ECE9E2]">
          {subjectAttendance.length === 0 ? (
            <div className="py-4 text-xs text-slate-500 text-center">
              {loaded ? "No subject attendance records yet." : "Loading attendance register..."}
            </div>
          ) : (
            subjectAttendance.map((sub) => (
              <div key={sub.code} className="py-2.5 flex items-center justify-between text-xs">
                <div className="min-w-0 pr-3">
                  <span className="font-mono font-bold text-[#1B365D] mr-2">{sub.code}</span>
                  <span className="text-slate-800 font-medium">{sub.name}</span>
                </div>
                <span
                  className={`font-mono font-bold px-2 py-0.5 rounded-sm shrink-0 ${
                    sub.pct >= 75
                      ? "bg-emerald-50 text-emerald-900"
                      : "bg-amber-50 text-amber-900"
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
