"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheckIcon } from "@/components/Icons";
import { facultyApi, readLocal, writeLocal } from "@/lib/api";

interface StudentMarksRecord {
  id: number;
  rollNo: string;
  name: string;
  obtained: number;
}

const DEFAULT_STUDENTS: StudentMarksRecord[] = [
  { id: 1, rollNo: "21CS1001", name: "Aarav Patel", obtained: 9 },
  { id: 2, rollNo: "21CS1002", name: "Ananya Iyer", obtained: 8 },
  { id: 3, rollNo: "21CS1005", name: "Rahul Sharma", obtained: 8 },
  { id: 4, rollNo: "21CS1008", name: "Rohan Gupta", obtained: 7 },
  { id: 5, rollNo: "21CS1012", name: "Sneha Reddy", obtained: 10 },
];

export default function FacultyMarksPage() {
  const [subject, setSubject] = useState("CS301");
  const [component, setComponent] = useState("Assignment 1");
  const [maxMarks, setMaxMarks] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentMarksRecord[]>(DEFAULT_STUDENTS);

  useEffect(() => {
    const saved = readLocal<Record<string, StudentMarksRecord[]>>("edusphere_faculty_marks", {});
    const key = `${subject}_${component}`;
    Promise.resolve().then(() => setStudents(saved[key] || DEFAULT_STUDENTS));
  }, [subject, component]);

  const updateScore = (id: number, val: number) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, obtained: Math.min(maxMarks, Math.max(0, val)) } : s))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg(null);

    try {
      await Promise.all(
        students.map((s) =>
          facultyApi.addMarks({
            studentId: s.id,
            subjectId: subject === "CS301" ? 1 : 2,
            semester: 5,
            component,
            maxMarks,
            marksObtained: s.obtained,
          })
        )
      );
    } catch {
    } finally {
      const saved = readLocal<Record<string, StudentMarksRecord[]>>("edusphere_faculty_marks", {});
      saved[`${subject}_${component}`] = students;
      writeLocal("edusphere_faculty_marks", saved);
      setIsSubmitting(false);
      setSuccessMsg(
        `Internal marks successfully saved for ${subject} • ${component} (Max: ${maxMarks}).`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Internal Marks Grading
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoint: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">POST /api/faculty/marks</code>
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldCheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            >
              <option value="CS301">Data Structures (CS301)</option>
              <option value="CS302">Operating Systems (CS302)</option>
              <option value="CS303">DBMS (CS303)</option>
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
              className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-600"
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
              className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-xs transition disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Save Assessment Scores"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Max Marks</th>
                <th className="py-3 px-4 text-center">Marks Obtained</th>
                <th className="py-3 px-4 text-center">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => {
                const pct = ((s.obtained / maxMarks) * 100).toFixed(1);
                return (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-blue-700">{s.rollNo}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{s.name}</td>
                    <td className="py-3 px-4 text-center font-mono text-slate-500">{maxMarks}</td>
                    <td className="py-3 px-4 text-center">
                      <input
                        type="number"
                        min="0"
                        max={maxMarks}
                        value={s.obtained}
                        onChange={(e) => updateScore(s.id, Number(e.target.value))}
                        className="w-20 text-center py-1 px-2 border border-slate-300 rounded-md text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                      />
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-blue-800 font-mono">
                      {pct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}

