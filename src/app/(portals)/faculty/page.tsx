"use client";

import React, { useState, useEffect } from "react";
import { facultyApi } from "@/lib/api";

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

  useEffect(() => {
    facultyApi
      .getDashboard()
      .then((d) => {
        if (d) {
          setInfo({
            name: d.name,
            department: d.department,
            employeeCode: d.employeeCode,
            assignedCourses: `${String(d.assignedCourses ?? 0).padStart(2, "0")} Courses`,
            courseCodes: d.courseCodes || "—",
            todayLectures: `${String(d.todayLectures ?? 0).padStart(2, "0")} Classes`,
            pendingAttendance: `${String(d.pendingAttendance ?? 0).padStart(2, "0")} Batch`,
          });
        }
      })
      .catch(() => {
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            {info ? `Faculty Workspace — ${info.name}` : "Faculty Workspace"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {info ? `${info.department} • Employee ID: ${info.employeeCode}` : "Loading faculty profile..."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase">Assigned Subjects</span>
          <div className="text-2xl font-extrabold text-[#141B24] mt-1">
            {info ? info.assignedCourses : "—"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">{info ? info.courseCodes : "—"}</span>
        </div>
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase">Today&apos;s Lectures</span>
          <div className="text-2xl font-extrabold text-[#1B365D] mt-1">
            {info ? info.todayLectures : "—"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Scheduled lecture hours</span>
        </div>
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase">Pending Attendance</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">
            {info ? info.pendingAttendance : "—"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Awaiting daily sync</span>
        </div>
      </div>
    </div>
  );
}
