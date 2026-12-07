"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

interface AttendanceRow {
  code: string;
  name: string;
  theory: string;
  practical: string;
  overall: string;
  status: string;
}

export default function AttendancePage() {
  const [selectedSem, setSelectedSem] = useState<string>("5");
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const semNum = selectedSem === "ALL" ? undefined : Number(selectedSem);
    studentApi
      .getAttendance(semNum)
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setRecords(
          data.map((item: any) => {
            const theory = item.theoryPct ?? item.theoryPercent ?? "0";
            const practical = item.practicalPct ?? item.practicalPercent ?? "0";
            const overall = item.overallPct ?? item.overallPercent ?? "0";
            const numericOverall = parseFloat(String(overall)) || 0;
            return {
              code: item.subjectCode,
              name: item.subjectName,
              theory: `${String(theory).replace("%", "")}%`,
              practical: `${String(practical).replace("%", "")}%`,
              overall: `${String(overall).replace("%", "")}%`,
              status: item.status || (numericOverall >= 75 ? "Good" : "Warning"),
            };
          })
        );
      })
      .catch(() => {
        if (active) setRecords([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [selectedSem]);

  const aggregateLabel =
    records.length > 0
      ? `${(
          records.reduce((sum, r) => sum + (parseFloat(r.overall) || 0), 0) / records.length
        ).toFixed(1)}%`
      : loaded
      ? "0.0%"
      : "—";

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Attendance Record {selectedSem === "ALL" ? "• All Semesters" : `• Semester ${selectedSem}`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Subject-wise breakdown of lectures and laboratories (Minimum 75% requirement)
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-500 block">Overall Aggregate</span>
          <span className="text-2xl font-extrabold text-[#1B365D]">{aggregateLabel}</span>
        </div>
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Filter Term:</span>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-md px-2.5 py-1 text-slate-700 font-medium cursor-pointer"
            >
              <option value="5">Semester 5</option>
              <option value="4">Semester 4</option>
              <option value="3">Semester 3</option>
              <option value="ALL">All Semesters</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => void studentApi.downloadAttendancePdf().catch(() => window.print())}
            className="text-xs font-bold text-[#1B365D] hover:text-blue-800 bg-white border border-slate-300 px-3 py-1.5 rounded-md hover:bg-[#F9F8F5] cursor-pointer transition"
          >
            Export Attendance PDF
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-[#D9D4CA] text-slate-600 font-bold uppercase tracking-wider text-[11px]">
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
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {loaded ? "No attendance records for this term." : "Loading attendance records..."}
                  </td>
                </tr>
              ) : (
                records.map((row) => (
                  <tr key={row.code} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#1B365D]">{row.code}</td>
                    <td className="py-3 px-4 font-medium text-[#141B24]">{row.name}</td>
                    <td className="py-3 px-4 text-center text-slate-700 font-medium">{row.theory}</td>
                    <td className="py-3 px-4 text-center text-slate-700 font-medium">{row.practical}</td>
                    <td className="py-3 px-4 text-center font-bold text-[#141B24]">{row.overall}</td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`font-bold px-2 py-0.5 rounded-sm border text-[10px] ${
                          row.status === "Good"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : row.status === "Warning"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {row.status}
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
