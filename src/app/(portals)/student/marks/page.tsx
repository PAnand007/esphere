"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

const SUBJECT_MARKS: Record<
  string,
  Array<{ name: string; max: number; obt: number; pct: string }>
> = {
  CS301: [
    { name: "Assignment 1", max: 10, obt: 8, pct: "80%" },
    { name: "Assignment 2", max: 10, obt: 9, pct: "90%" },
    { name: "Sessional Test 1", max: 20, obt: 16, pct: "80%" },
    { name: "Sessional Test 2", max: 20, obt: 15, pct: "75%" },
    { name: "Attendance Weightage", max: 10, obt: 8, pct: "80%" },
  ],
  CS302: [
    { name: "Assignment 1", max: 10, obt: 9, pct: "90%" },
    { name: "Assignment 2", max: 10, obt: 8, pct: "80%" },
    { name: "Sessional Test 1", max: 20, obt: 17, pct: "85%" },
    { name: "Sessional Test 2", max: 20, obt: 18, pct: "90%" },
    { name: "Attendance Weightage", max: 10, obt: 9, pct: "90%" },
  ],
  CS303: [
    { name: "Assignment 1", max: 10, obt: 7, pct: "70%" },
    { name: "Assignment 2", max: 10, obt: 8, pct: "80%" },
    { name: "Sessional Test 1", max: 20, obt: 14, pct: "70%" },
    { name: "Sessional Test 2", max: 20, obt: 16, pct: "80%" },
    { name: "Attendance Weightage", max: 10, obt: 8, pct: "80%" },
  ],
  CS304: [
    { name: "Assignment 1", max: 10, obt: 8, pct: "80%" },
    { name: "Assignment 2", max: 10, obt: 7, pct: "70%" },
    { name: "Sessional Test 1", max: 20, obt: 15, pct: "75%" },
    { name: "Sessional Test 2", max: 20, obt: 17, pct: "85%" },
    { name: "Attendance Weightage", max: 10, obt: 8, pct: "80%" },
  ],
  CS305: [
    { name: "Assignment 1", max: 10, obt: 9, pct: "90%" },
    { name: "Assignment 2", max: 10, obt: 9, pct: "90%" },
    { name: "Sessional Test 1", max: 20, obt: 18, pct: "90%" },
    { name: "Sessional Test 2", max: 20, obt: 16, pct: "80%" },
    { name: "Attendance Weightage", max: 10, obt: 9, pct: "90%" },
  ],
};

export default function MarksPage() {
  const [selectedSubject, setSelectedSubject] = useState("CS301");
  const [apiComponents, setApiComponents] = useState<typeof SUBJECT_MARKS["CS301"] | null>(null);

  useEffect(() => {
    async function loadMarks() {
      try {
        const data = await studentApi.getInternalMarks();
        if (data && Array.isArray(data) && data.length > 0) {
          setApiComponents(
            data.map((m: any) => {
              const obtained = m.obtainedMarks ?? m.marksObtained ?? 0;
              const max = m.maxMarks || 20;
              return {
                name: m.component || "Internal Component",
                max: max,
                obt: obtained,
                pct: `${Math.round((obtained / max) * 100)}%`,
              };
            })
          );
        }
      } catch {
      }
    }
    loadMarks();
  }, []);

  const components = selectedSubject === "CS301" && apiComponents
    ? apiComponents
    : SUBJECT_MARKS[selectedSubject] || SUBJECT_MARKS.CS301;
  const totalMax = components.reduce((acc, c) => acc + c.max, 0);
  const totalObtained = components.reduce((acc, c) => acc + c.obt, 0);
  const totalPct = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Internal Marks Assessment
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Component breakdown of continuous internal evaluation (CIE)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 font-semibold cursor-pointer"
          >
            <option value="CS301">Data Structures & Algorithms (CS301)</option>
            <option value="CS302">Operating Systems (CS302)</option>
            <option value="CS303">DBMS (CS303)</option>
            <option value="CS304">Computer Networks (CS304)</option>
            <option value="CS305">Software Engineering (CS305)</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Evaluation Component</th>
                <th className="py-3.5 px-4 text-center">Maximum Marks</th>
                <th className="py-3.5 px-4 text-center">Marks Obtained</th>
                <th className="py-3.5 px-4 text-center">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {components.map((c) => (
                <tr key={c.name} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                  <td className="py-3 px-4 text-center text-slate-500 font-mono">{c.max}</td>
                  <td className="py-3 px-4 text-center font-bold text-blue-700 font-mono">{c.obt}</td>
                  <td className="py-3 px-4 text-center font-semibold text-slate-700">{c.pct}</td>
                </tr>
              ))}
              <tr className="bg-blue-50/50 font-bold text-slate-900 border-t-2 border-slate-200">
                <td className="py-3.5 px-4 uppercase tracking-wider">Total Score</td>
                <td className="py-3.5 px-4 text-center font-mono">{totalMax}</td>
                <td className="py-3.5 px-4 text-center font-mono text-blue-700 text-sm">{totalObtained}</td>
                <td className="py-3.5 px-4 text-center text-sm font-extrabold text-blue-700">{totalPct}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

