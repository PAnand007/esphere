"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

const TERM_RECORDS: Record<
  string,
  {
    label: string;
    aggregate: string;
    rows: Array<{
      code: string;
      name: string;
      theory: string;
      practical: string;
      overall: string;
      status: string;
    }>;
  }
> = {
  "Semester 5": {
    label: "Semester 5",
    aggregate: "80.4%",
    rows: [
      { code: "CS301", name: "Data Structures & Algorithms", theory: "75%", practical: "90%", overall: "82%", status: "Good" },
      { code: "CS302", name: "Operating Systems", theory: "80%", practical: "85%", overall: "83%", status: "Good" },
      { code: "CS303", name: "Database Management Systems", theory: "70%", practical: "88%", overall: "79%", status: "Good" },
      { code: "CS304", name: "Computer Networks", theory: "78%", practical: "82%", overall: "80%", status: "Good" },
      { code: "CS305", name: "Software Engineering", theory: "72%", practical: "85%", overall: "78%", status: "Good" },
    ],
  },
  "Semester 4": {
    label: "Semester 4",
    aggregate: "85.2%",
    rows: [
      { code: "CS201", name: "Discrete Mathematics", theory: "84%", practical: "-", overall: "84%", status: "Good" },
      { code: "CS202", name: "Computer Organization", theory: "82%", practical: "90%", overall: "86%", status: "Good" },
      { code: "CS203", name: "Object Oriented Programming", theory: "85%", practical: "92%", overall: "88%", status: "Good" },
      { code: "CS204", name: "Microprocessors & Interfacing", theory: "80%", practical: "86%", overall: "83%", status: "Good" },
    ],
  },
  "Semester 3": {
    label: "Semester 3",
    aggregate: "73.5%",
    rows: [
      { code: "CS101", name: "Digital Logic Design", theory: "70%", practical: "80%", overall: "75%", status: "Good" },
      { code: "CS102", name: "Data Communication", theory: "68%", practical: "74%", overall: "71%", status: "Warning" },
      { code: "CS103", name: "Linear Algebra & Probability", theory: "74%", practical: "-", overall: "74%", status: "Warning" },
    ],
  },
};

export default function AttendancePage() {
  const [selectedTerm, setSelectedTerm] = useState("Semester 5");
  const [apiRecords, setApiRecords] = useState<typeof TERM_RECORDS["Semester 5"]["rows"] | null>(null);

  useEffect(() => {
    async function loadAttendance() {
      try {
        const data = await studentApi.getAttendance();
        if (data && Array.isArray(data) && data.length > 0) {
          setApiRecords(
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
      }
    }
    loadAttendance();
  }, []);

  const currentTerm = TERM_RECORDS[selectedTerm] || TERM_RECORDS["Semester 5"];
  const records = selectedTerm === "Semester 5" && apiRecords ? apiRecords : currentTerm.rows;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Attendance Record &bull; {currentTerm.label}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Subject-wise breakdown of lectures and laboratories (Minimum 75% requirement)
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-slate-500 block">Overall Aggregate</span>
          <span className="text-2xl font-extrabold text-blue-700">{currentTerm.aggregate}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Filter Term:</span>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-md px-2.5 py-1 text-slate-700 font-medium cursor-pointer"
            >
              <option value="Semester 5">Semester 5 (Current)</option>
              <option value="Semester 4">Semester 4</option>
              <option value="Semester 3">Semester 3</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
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
