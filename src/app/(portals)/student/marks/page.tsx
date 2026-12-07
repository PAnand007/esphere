"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

interface MarkComponentRow {
  name: string;
  max: number;
  obt: number;
  pct: string;
}

interface SubjectOption {
  code: string;
  name: string;
}

export default function MarksPage() {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [marksBySubject, setMarksBySubject] = useState<Record<string, MarkComponentRow[]>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadMarks() {
      try {
        const [subsData, marksData] = await Promise.all([
          studentApi.getSubjects().catch(() => []),
          studentApi.getInternalMarks(),
        ]);

        const grouped: Record<string, MarkComponentRow[]> = {};
        const subMap = new Map<string, string>();

        if (Array.isArray(subsData)) {
          for (const s of subsData) {
            if (s.subjectCode) subMap.set(s.subjectCode, s.subjectName || s.subjectCode);
          }
        }

        if (Array.isArray(marksData)) {
          for (const m of marksData) {
            const code = m.subject?.subjectCode || "GENERAL";
            const name = m.subject?.subjectName || code;
            if (!subMap.has(code)) subMap.set(code, name);
            const obtained = m.obtainedMarks ?? m.marksObtained ?? 0;
            const max = m.maxMarks || 20;
            if (!grouped[code]) grouped[code] = [];
            grouped[code].push({
              name: m.component || "Internal Component",
              max,
              obt: obtained,
              pct: `${Math.round((obtained / max) * 100)}%`,
            });
          }
        }

        const options = Array.from(subMap.entries()).map(([code, name]) => ({ code, name }));
        setSubjects(options);
        setMarksBySubject(grouped);
        if (options.length > 0) {
          setSelectedSubject((prev) => prev || options[0].code);
        }
      } catch {
      } finally {
        setLoaded(true);
      }
    }
    loadMarks();
  }, []);

  const components = selectedSubject ? marksBySubject[selectedSubject] || [] : [];
  const totalMax = components.reduce((acc, c) => acc + c.max, 0);
  const totalObtained = components.reduce((acc, c) => acc + c.obt, 0);
  const totalPct = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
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
            className="text-xs bg-[#F9F8F5] border border-slate-300 rounded px-3 py-2 text-slate-800 font-semibold cursor-pointer"
          >
            {subjects.length === 0 ? (
              <option value="">{loaded ? "No subjects found" : "Loading..."}</option>
            ) : (
              subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.name} ({sub.code})
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-[#D9D4CA] text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Evaluation Component</th>
                <th className="py-3.5 px-4 text-center">Maximum Marks</th>
                <th className="py-3.5 px-4 text-center">Marks Obtained</th>
                <th className="py-3.5 px-4 text-center">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {components.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    {loaded ? "No internal marks uploaded for this subject yet." : "Loading internal marks..."}
                  </td>
                </tr>
              ) : (
                <>
                  {components.map((c) => (
                    <tr key={c.name} className="hover:bg-[#F9F8F5]/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-[#141B24]">{c.name}</td>
                      <td className="py-3 px-4 text-center text-slate-500 font-mono">{c.max}</td>
                      <td className="py-3 px-4 text-center font-bold text-[#1B365D] font-mono">{c.obt}</td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-700">{c.pct}</td>
                    </tr>
                  ))}
                  <tr className="bg-blue-50/50 font-bold text-[#141B24] border-t-2 border-[#D9D4CA]">
                    <td className="py-3.5 px-4 uppercase tracking-wider">Total Score</td>
                    <td className="py-3.5 px-4 text-center font-mono">{totalMax}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-[#1B365D] text-sm">{totalObtained}</td>
                    <td className="py-3.5 px-4 text-center text-sm font-extrabold text-[#1B365D]">{totalPct}%</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
