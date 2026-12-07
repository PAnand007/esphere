"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheckIcon } from "@/components/Icons";
import { facultyApi } from "@/lib/api";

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
  const [date, setDate] = useState("2026-11-01");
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
        setErrorMsg(err instanceof Error ? err.message : "Failed to load students/subjects.");
      } finally {
        setLoaded(true);
      }
    }
    loadLive();
  }, []);

  const toggleStatus = (id: number, newStatus: "PRESENT" | "ABSENT" | "LEAVE") => {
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
        `Attendance recorded successfully for ${selectedSub?.subjectCode || subjectId} on ${date}. (${presentCount}/${roster.length} Present)`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save attendance.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Class Attendance Marking
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Daily lecture and laboratory attendance register
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll("PRESENT")}
            className="text-xs font-semibold px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md hover:bg-emerald-100 cursor-pointer"
          >
            Mark All Present
          </button>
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
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Select Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
            >
              {subjects.length === 0 ? (
                <option value={0}>{loaded ? "No subjects configured" : "Loading subjects..."}</option>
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
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Lecture Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting || roster.length === 0 || !subjectId}
              className="w-full py-2 px-4 bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold rounded transition disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Save & Sync Attendance"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-[#D9D4CA] text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roster.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-400">
                    {loaded ? "No enrolled students found." : "Loading student roster..."}
                  </td>
                </tr>
              ) : (
                roster.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#1B365D]">{s.rollNo}</td>
                    <td className="py-3 px-4 font-medium text-[#141B24]">{s.name}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        {(["PRESENT", "ABSENT", "LEAVE"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => toggleStatus(s.id, st)}
                            className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                              s.status === st
                                ? st === "PRESENT"
                                  ? "bg-emerald-600 text-white"
                                  : st === "ABSENT"
                                  ? "bg-red-600 text-white"
                                  : "bg-amber-500 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
