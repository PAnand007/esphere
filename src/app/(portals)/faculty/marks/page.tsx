"use client";

import React, { useState, useEffect } from "react";
import { facultyApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface StudentMarksRecord {
  id: number;
  rollNo: string;
  name: string;
  obtained: number;
}

interface SubjectOption {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
}

export default function FacultyMarksPage() {
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [subjectId, setSubjectId] = useState<number>(0);
  const [component, setComponent] = useState("Assignment 1");
  const [maxMarks, setMaxMarks] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentMarksRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadLive() {
      try {
        const [studentsData, subjectsData] = await Promise.all([
          facultyApi.getStudents(),
          facultyApi.getSubjects(),
        ]);
        if (Array.isArray(studentsData)) {
          setStudents(
            studentsData.map((s: any) => ({
              id: s.studentId,
              rollNo: s.rollNo,
              name: s.user?.name || s.rollNo,
              obtained: 0,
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

  useEffect(() => {
    if (!loaded || !subjectId) return;
    let cancelled = false;
    async function syncSavedMarks() {
      try {
        const saved = await facultyApi.getMarks(subjectId, component);
        if (cancelled || !Array.isArray(saved)) return;
        const scoreByStudent = new Map<number, number>();
        let matchedMax: number | null = null;
        for (const item of saved) {
          scoreByStudent.set(
            Number(item.studentId),
            Number(item.obtainedMarks ?? 0)
          );
          if (matchedMax === null && Number(item.maxMarks) > 0) {
            matchedMax = Number(item.maxMarks);
          }
        }
        if (matchedMax !== null) {
          setMaxMarks(matchedMax);
        }
        setStudents((prev) =>
          prev.map((s) => ({
            ...s,
            obtained: scoreByStudent.get(s.id) ?? 0,
          }))
        );
      } catch {
      }
    }
    void syncSavedMarks();
    return () => {
      cancelled = true;
    };
  }, [loaded, subjectId, component]);

  const updateScore = (id: number, val: number) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, obtained: Math.min(maxMarks, Math.max(0, val)) } : s
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || students.length === 0) return;
    setIsSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await Promise.all(
        students.map((s) =>
          facultyApi.addMarks({
            studentId: s.id,
            subjectId,
            semester: 5,
            component,
            maxMarks,
            marksObtained: s.obtained,
          })
        )
      );
      const selectedSub = subjects.find((s) => s.subjectId === subjectId);
      setSuccessMsg(
        `Saved marks for ${selectedSub?.subjectCode || subjectId} • ${component} (Max ${maxMarks}).`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save marks.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
          Internal Marks Entry
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Enter assignment and sessional test scores per subject
        </p>
      </div>

      {successMsg && <StatusBanner tone="ok">{successMsg}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <form onSubmit={handleSubmit} className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor="marks-subject"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Subject
            </label>
            <select
              id="marks-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="erp-input text-xs font-semibold"
            >
              {subjects.length === 0 ? (
                <option value={0}>
                  {loaded ? "No subjects found" : "Loading..."}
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
              htmlFor="marks-component"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Component
            </label>
            <select
              id="marks-component"
              value={component}
              onChange={(e) => {
                const comp = e.target.value;
                setComponent(comp);
                if (comp.startsWith("Assignment")) setMaxMarks(10);
                else if (comp.startsWith("Sessional")) setMaxMarks(20);
                else setMaxMarks(10);
              }}
              className="erp-input text-xs font-semibold"
            >
              <option>Assignment 1</option>
              <option>Assignment 2</option>
              <option>Sessional Test 1</option>
              <option>Sessional Test 2</option>
              <option>Attendance Weightage</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="marks-max"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Max Marks
            </label>
            <input
              id="marks-max"
              type="number"
              value={maxMarks}
              onChange={(e) => setMaxMarks(Number(e.target.value))}
              className="erp-input text-xs font-mono font-semibold"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting || students.length === 0 || !subjectId}
              className="erp-btn-primary w-full py-2 px-4 text-xs font-bold disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Save Marks"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Max Marks</th>
                <th className="py-3 px-4 text-center">Marks Obtained</th>
                <th className="py-3 px-4 text-center">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No enrolled students found."
                      : "Loading student roster..."}
                  </td>
                </tr>
              ) : (
                students.map((s) => {
                  const pct =
                    maxMarks > 0
                      ? ((s.obtained / maxMarks) * 100).toFixed(1)
                      : "0.0";
                  return (
                    <tr key={s.id} className="hover:bg-surface-muted">
                      <td className="py-3 px-4 font-mono font-bold text-accent">
                        {s.rollNo}
                      </td>
                      <td className="py-3 px-4 font-medium text-ink">
                        {s.name}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-ink-muted">
                        {maxMarks}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <input
                          aria-label={`Marks for ${s.name}`}
                          type="number"
                          min="0"
                          max={maxMarks}
                          value={s.obtained}
                          onChange={(e) =>
                            updateScore(s.id, Number(e.target.value))
                          }
                          className="w-20 text-center py-1 px-2 border border-line rounded-sm text-xs font-mono font-bold text-ink"
                        />
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-accent font-mono">
                        {pct}%
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}
