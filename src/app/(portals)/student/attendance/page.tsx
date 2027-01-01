"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const semNum = selectedSem === "ALL" ? undefined : Number(selectedSem);
    Promise.resolve()
      .then(() => {
        if (active) setErrorMsg(null);
        return studentApi.getAttendance(semNum);
      })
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
      .catch((err: unknown) => {
        if (active) {
          setRecords([]);
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Could not load attendance records."
          );
        }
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
          records.reduce((sum, r) => sum + (parseFloat(r.overall) || 0), 0) /
          records.length
        ).toFixed(1)}%`
      : loaded
      ? "0.0%"
      : "—";

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Attendance Record{" "}
            {selectedSem === "ALL"
              ? "• All Semesters"
              : `• Semester ${selectedSem}`}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Lecture and laboratory totals per subject (75% exam minimum)
          </p>
        </div>
        <div className="sm:text-right">
          <span className="text-[11px] font-semibold text-ink-muted uppercase block">
            Overall Aggregate
          </span>
          <span className="text-2xl font-extrabold font-mono text-accent">
            {aggregateLabel}
          </span>
        </div>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="att-sem-filter"
              className="text-xs font-bold text-ink"
            >
              Term:
            </label>
            <select
              id="att-sem-filter"
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
              className="text-xs bg-surface border border-line rounded-sm px-2.5 py-1.5 text-ink font-medium cursor-pointer"
            >
              <option value="5">Semester 5</option>
              <option value="4">Semester 4</option>
              <option value="3">Semester 3</option>
              <option value="ALL">All Semesters</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() =>
              void studentApi.downloadAttendancePdf().catch(() => window.print())
            }
            className="erp-btn-secondary px-3 py-1.5 text-xs font-bold text-accent"
          >
            Export Attendance PDF
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="py-3 px-4">Subject Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4 text-center">Theory (%)</th>
                <th className="py-3 px-4 text-center">Practical (%)</th>
                <th className="py-3 px-4 text-center">Overall (%)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No attendance records for this term."
                      : "Loading attendance records..."}
                  </td>
                </tr>
              ) : (
                records.map((row) => (
                  <tr key={row.code} className="hover:bg-surface-muted">
                    <td className="py-3 px-4 font-mono font-bold text-accent">
                      {row.code}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink">
                      {row.name}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-ink-muted">
                      {row.theory}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-ink-muted">
                      {row.practical}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-ink">
                      {row.overall}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`erp-stamp ${
                          row.status === "Good"
                            ? "erp-stamp-ok"
                            : row.status === "Warning"
                            ? "erp-stamp-warn"
                            : "erp-stamp-err"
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
