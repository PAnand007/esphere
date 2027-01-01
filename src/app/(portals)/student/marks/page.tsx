"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [marksBySubject, setMarksBySubject] = useState<
    Record<string, MarkComponentRow[]>
  >({});
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
            if (s.subjectCode)
              subMap.set(s.subjectCode, s.subjectName || s.subjectCode);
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

        const options = Array.from(subMap.entries()).map(([code, name]) => ({
          code,
          name,
        }));
        setSubjects(options);
        setMarksBySubject(grouped);
        if (options.length > 0) {
          setSelectedSubject((prev) => prev || options[0].code);
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load internal marks."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadMarks();
  }, []);

  const components = selectedSubject
    ? marksBySubject[selectedSubject] || []
    : [];
  const totalMax = components.reduce((acc, c) => acc + c.max, 0);
  const totalObtained = components.reduce((acc, c) => acc + c.obt, 0);
  const totalPct =
    totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Internal Marks
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Continuous internal evaluation scores by subject
          </p>
        </div>
        <div>
          <select
            aria-label="Filter marks by subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="text-xs bg-surface border border-line rounded-sm px-3 py-2 text-ink font-semibold cursor-pointer"
          >
            {subjects.length === 0 ? (
              <option value="">
                {loaded ? "No subjects found" : "Loading..."}
              </option>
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

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-ledger">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="py-3.5 px-4">Evaluation Component</th>
                <th className="py-3.5 px-4 text-center">Maximum Marks</th>
                <th className="py-3.5 px-4 text-center">Marks Obtained</th>
                <th className="py-3.5 px-4 text-center">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {components.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No internal marks uploaded for this subject yet."
                      : "Loading internal marks..."}
                  </td>
                </tr>
              ) : (
                <>
                  {components.map((c) => (
                    <tr key={c.name} className="hover:bg-surface-muted">
                      <td className="py-3 px-4 font-bold text-ink">{c.name}</td>
                      <td className="py-3 px-4 text-center text-ink-muted font-mono">
                        {c.max}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-accent font-mono">
                        {c.obt}
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-ink-muted">
                        {c.pct}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-surface-muted font-bold text-ink border-t-2 border-line">
                    <td className="py-3.5 px-4 uppercase tracking-wider">
                      Total Score
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono">
                      {totalMax}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-accent text-sm">
                      {totalObtained}
                    </td>
                    <td className="py-3.5 px-4 text-center text-sm font-mono font-extrabold text-accent">
                      {totalPct}%
                    </td>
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
