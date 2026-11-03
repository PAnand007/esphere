"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

const DEFAULT_RECORDS = [
  { code: "CS301", name: "Data Structures & Algorithms", theory: "75%", practical: "90%", overall: "82%", status: "Good" },
  { code: "CS302", name: "Operating Systems", theory: "80%", practical: "85%", overall: "83%", status: "Good" },
  { code: "CS303", name: "Database Management Systems", theory: "70%", practical: "88%", overall: "79%", status: "Good" },
  { code: "CS304", name: "Computer Networks", theory: "78%", practical: "82%", overall: "80%", status: "Good" },
  { code: "CS305", name: "Software Engineering", theory: "72%", practical: "85%", overall: "78%", status: "Good" },
];

export default function AttendancePage() {
  const [records, setRecords] = useState(DEFAULT_RECORDS);

  useEffect(() => {
    async function loadAttendance() {
      try {
        const data = await studentApi.getAttendance();
        if (data && Array.isArray(data) && data.length > 0) {
          setRecords(
            data.map((item: any) => {
              const theory = item.theoryPct ?? item.theoryPercent ?? "0";
              const practical = item.practicalPct ?? item.practicalPercent ?? "0";
              const overall = item.overallPct ?? item.overallPercent ?? "0";
              const cleanTheory = String(theory).replace("%", "") + "%";
              const cleanPractical = String(practical).replace("%", "") + "%";
              const cleanOverall = String(overall).replace("%", "") + "%";
              const numericOverall = parseFloat(String(overall)) || 0;
              return {
                code: item.subjectCode,
                name: item.subjectName,
                theory: cleanTheory,
                practical: cleanPractical,
                overall: cleanOverall,
                status: item.status || (numericOverall >= 75 ? "Good" : "Warning"),
              };
            })
          );
        }
      } catch {
        // Fallback to default state
      }
    }
    loadAttendance();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Attendance Record &bull; Semester 5
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Subject-wise breakdown of lectures and laboratories (Minimum 75% requirement)
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-500 block">Overall Aggregate</span>
          <span className="text-2xl font-extrabold text-blue-700">82.0%</span>
        </div>
      </div>

      {/* Attendance Table (Matches Wireframe 1.3) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Filter Term:</span>
            <select className="text-xs bg-white border border-slate-300 rounded-md px-2.5 py-1 text-slate-700 font-medium">
              <option>Semester 5 (Current)</option>
              <option>Semester 4</option>
              <option>Semester 3</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => alert("Exporting Attendance Record (PDF)...")}
            className="text-xs font-bold text-blue-700 hover:text-blue-800 bg-white border border-slate-300 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer transition shadow-2xs"
          >
            Export Attendance PDF
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Subject Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4 text-center">Theory (%)</th>
                <th className="py-3 px-4 text-center">Practical (%)</th>
                <th className="py-3 px-4 text-center">Overall (%)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((row) => (
                <tr key={row.code} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-blue-700">{row.code}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{row.name}</td>
                  <td className="py-3 px-4 text-center text-slate-700 font-medium">{row.theory}</td>
                  <td className="py-3 px-4 text-center text-slate-700 font-medium">{row.practical}</td>
                  <td className="py-3 px-4 text-center font-bold text-slate-900">{row.overall}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200 text-[10px]">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
