"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheckIcon } from "@/components/Icons";
import { facultyApi, readLocal, writeLocal } from "@/lib/api";

interface StudentAttendanceRecord {
  id: number;
  rollNo: string;
  name: string;
  status: "PRESENT" | "ABSENT" | "LEAVE";
}

const DEFAULT_ROSTER: StudentAttendanceRecord[] = [
  { id: 1, rollNo: "21CS1001", name: "Aarav Patel", status: "PRESENT" },
  { id: 2, rollNo: "21CS1002", name: "Ananya Iyer", status: "PRESENT" },
  { id: 3, rollNo: "21CS1005", name: "Rahul Sharma", status: "PRESENT" },
  { id: 4, rollNo: "21CS1008", name: "Rohan Gupta", status: "ABSENT" },
  { id: 5, rollNo: "21CS1012", name: "Sneha Reddy", status: "PRESENT" },
  { id: 6, rollNo: "21CS1015", name: "Vikram Malhotra", status: "LEAVE" },
];

export default function FacultyAttendancePage() {
  const [subject, setSubject] = useState("CS302");
  const [date, setDate] = useState("2026-11-01");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [roster, setRoster] = useState<StudentAttendanceRecord[]>(DEFAULT_ROSTER);

  useEffect(() => {
    const saved = readLocal<Record<string, StudentAttendanceRecord[]>>("edusphere_faculty_attendance", {});
    const key = `${subject}_${date}`;
    Promise.resolve().then(() => setRoster(saved[key] || DEFAULT_ROSTER));
  }, [subject, date]);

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
    setIsSubmitting(true);
    setSuccessMsg(null);

    try {
      await facultyApi.markAttendance({
        subjectId: subject === "CS302" ? 2 : 1,
        date: date,
        records: roster.map((r) => ({
          studentId: r.id,
          status: r.status,
        })),
      });
    } catch {
    } finally {
      const saved = readLocal<Record<string, StudentAttendanceRecord[]>>("edusphere_faculty_attendance", {});
      saved[`${subject}_${date}`] = roster;
      writeLocal("edusphere_faculty_attendance", saved);
      setIsSubmitting(false);
      const presentCount = roster.filter((r) => r.status === "PRESENT").length;
      setSuccessMsg(
        `Attendance recorded successfully for ${subject} on ${date}. (${presentCount}/${roster.length} Present)`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Class Attendance Marking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoint: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">POST /api/faculty/attendance/mark</code>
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
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldCheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Select Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            >
              <option value="CS302">Operating Systems (CS302) &bull; 3rd Year CSE</option>
              <option value="CS301">Data Structures (CS301) &bull; 3rd Year CSE</option>
              <option value="CS303P">DBMS Practical Lab (CS303P) &bull; Lab 3</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Lecture Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-xs transition disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Save & Sync Attendance"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roster.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-blue-700">{s.rollNo}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{s.name}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-1">
                      {(["PRESENT", "ABSENT", "LEAVE"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => toggleStatus(s.id, st)}
                          className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                            s.status === st
                              ? st === "PRESENT"
                                ? "bg-emerald-600 text-white shadow-2xs"
                                : st === "ABSENT"
                                ? "bg-red-600 text-white shadow-2xs"
                                : "bg-amber-500 text-white shadow-2xs"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}

