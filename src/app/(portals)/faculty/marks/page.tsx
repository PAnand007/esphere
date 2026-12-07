"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheckIcon } from "@/components/Icons";
import { facultyApi } from "@/lib/api";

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
        setErrorMsg(err instanceof Error ? err.message : "Failed to load students/subjects.");
      } finally {
        setLoaded(true);
      }
    }
    loadLive();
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
          scoreByStudent.set(Number(item.studentId), Number(item.obtainedMarks ?? 0));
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
    syncSavedMarks();
    return () => {
      cancelled = true;
    };
  }, [loaded, subjectId, component]);

  const updateScore = (id: number, val: number) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, obtained: Math.min(maxMarks, Math.max(0, val)) } : s))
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
        `Internal marks successfully saved for ${selectedSub?.subjectCode || subjectId} • ${component} (Max: ${maxMarks}).`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save marks.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Internal Marks Grading
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Continuous internal evaluation and sessional score entry
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-medium flex items-center gap-2">
          <ShieldCheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
            >
              {subjects.length === 0 ? (
                <option value={0}>{loaded ? "No subjects found" : "Loading..."}</option>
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
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Component</label>
            <select
              value={component}
              onChange={(e) => {
                const comp = e.target.value;
                setComponent(comp);
                if (comp.startsWith("Assignment")) setMaxMarks(10);
                else if (comp.startsWith("Sessional")) setMaxMarks(20);
                else setMaxMarks(10);
              }}
              className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
            >
              <option>Assignment 1</option>
              <option>Assignment 2</option>
              <option>Sessional Test 1</option>
              <option>Sessional Test 2</option>
              <option>Attendance Weightage</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Max Marks</label>
            <input
              type="number"
              value={maxMarks}
              onChange={(e) => setMaxMarks(Number(e.target.value))}
              className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting || students.length === 0 || !subjectId}
              className="w-full py-2 px-4 bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold rounded transition disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Save Assessment Scores"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-[#D9D4CA] text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Max Marks</th>
                <th className="py-3 px-4 text-center">Marks Obtained</th>
                <th className="py-3 px-4 text-center">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    {loaded ? "No enrolled students found." : "Loading student roster..."}
                  </td>
                </tr>
              ) : (
                students.map((s) => {
                  const pct = maxMarks > 0 ? ((s.obtained / maxMarks) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={s.id} className="hover:bg-[#F9F8F5]/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#1B365D]">{s.rollNo}</td>
                      <td className="py-3 px-4 font-medium text-[#141B24]">{s.name}</td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">{maxMarks}</td>
                      <td className="py-3 px-4 text-center">
                        <input
                          type="number"
                          min="0"
                          max={maxMarks}
                          value={s.obtained}
                          onChange={(e) => updateScore(s.id, Number(e.target.value))}
                          className="w-20 text-center py-1 px-2 border border-slate-300 rounded-md text-xs font-bold text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                        />
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-blue-800 font-mono">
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
