"use client";

import React, { useState, useEffect } from "react";
import { facultyApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface StudentAttendanceRecord {
  id: number;
  rollNo: string;
  name: string;
  status: "PRESENT" | "ABSENT" | "LEAVE";
}

interface SubjectOption {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
}

export default function FacultyAttendancePage() {
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [subjectId, setSubjectId] = useState<number>(0);
  const [date, setDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [roster, setRoster] = useState<StudentAttendanceRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadLive() {
      try {
        const [studentsData, subjectsData] = await Promise.all([
          facultyApi.getStudents(),
          facultyApi.getSubjects(),
        ]);
        setDate((prev) => prev || new Date().toISOString().slice(0, 10));
        if (Array.isArray(studentsData)) {
          setRoster(
            studentsData.map((s: any) => ({
              id: s.studentId,
              rollNo: s.rollNo,
              name: s.user?.name || s.rollNo,
              status: "PRESENT",
            }))
          );
        }
        if (Array.isArray(subjectsData)) {
          setSubjects(subjectsData);
          if (subjectsData.length > 0) {
            setSubjectId((prev) => prev || subjectsData[0].subjectId);
          }
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load student roster or subjects."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadLive();
  }, []);

  const toggleStatus = (
    id: number,
    newStatus: "PRESENT" | "ABSENT" | "LEAVE"
  ) => {
    setRoster((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
  };

  const handleMarkAll = (status: "PRESENT" | "ABSENT") => {
    setRoster((prev) => prev.map((s) => ({ ...s, status })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || roster.length === 0) return;
    setIsSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await facultyApi.markAttendance({
        subjectId,
        date,
        entries: roster.map((r) => ({
          studentId: r.id,
          status: r.status,
        })),
      });
      const presentCount = roster.filter((r) => r.status === "PRESENT").length;
      const selectedSub = subjects.find((s) => s.subjectId === subjectId);
      setSuccessMsg(
        `Saved attendance for ${selectedSub?.subjectCode || subjectId} on ${date} (${presentCount}/${roster.length} present).`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save attendance."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Class Attendance Register
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Record lecture and laboratory attendance for enrolled students
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll("PRESENT")}
            className="erp-btn-secondary px-3 py-1.5 text-xs font-semibold text-ok"
          >
            Mark All Present
          </button>
        </div>
      </div>

      {successMsg && <StatusBanner tone="ok">{successMsg}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <form onSubmit={handleSubmit} className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="att-subject"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Subject
            </label>
            <select
              id="att-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="erp-input text-xs font-semibold"
            >
              {subjects.length === 0 ? (
                <option value={0}>
                  {loaded ? "No subjects configured" : "Loading subjects..."}
                </option>
              ) : (
                subjects.map((sub) => (
                  <option key={sub.subjectId} value={sub.subjectId}>
                    {sub.subjectName} ({sub.subjectCode})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="att-date"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Lecture Date
            </label>
            <input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="erp-input text-xs font-semibold"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting || roster.length === 0 || !subjectId}
              className="erp-btn-primary w-full py-2 px-4 text-xs font-bold disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {roster.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No enrolled students found."
                      : "Loading student roster..."}
                  </td>
                </tr>
              ) : (
                roster.map((s) => (
                  <tr key={s.id} className="hover:bg-surface-muted">
                    <td className="py-3 px-4 font-mono font-bold text-accent">
                      {s.rollNo}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink">{s.name}</td>
                    <td className="py-3 px-4">
                      <div
                        className="flex items-center justify-center gap-1.5"
                        role="group"
                        aria-label={`Attendance status for ${s.name}`}
                      >
                        {(["PRESENT", "ABSENT", "LEAVE"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            aria-pressed={s.status === st}
                            onClick={() => toggleStatus(s.id, st)}
                            className={`px-2.5 py-1 rounded-sm border text-[11px] font-bold cursor-pointer ${
                              s.status === st
                                ? st === "PRESENT"
                                  ? "bg-ok text-white border-ok"
                                  : st === "ABSENT"
                                  ? "bg-err text-white border-err"
                                  : "bg-warn text-white border-warn"
                                : "bg-surface text-ink-muted border-line hover:bg-surface-muted hover:text-ink"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}
