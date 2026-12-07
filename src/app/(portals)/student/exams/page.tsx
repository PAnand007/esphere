"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { XMarkIcon } from "@/components/Icons";

interface ExamRow {
  date: string;
  day: string;
  time: string;
  code: string;
  name: string;
  venue: string;
}

export default function ExamsPage() {
  const [exams, setExams] = useState<ExamRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [studentInfo, setStudentInfo] = useState({
    name: "-",
    rollNo: "-",
    program: "-",
    semester: "-",
  });

  useEffect(() => {
    async function loadExams() {
      try {
        const [profile, timetable] = await Promise.all([
          studentApi.getProfile().catch(() => null),
          studentApi.getExamTimetable(),
        ]);
        if (profile) {
          setStudentInfo({
            name: profile.user?.name || profile.rollNo || "-",
            rollNo: profile.rollNo || "-",
            program: profile.course?.branch || profile.course?.courseName || "B.Tech",
            semester: profile.currentSemester ? `Sem ${profile.currentSemester}` : "-",
          });
        }
        if (Array.isArray(timetable)) {
          setExams(
            timetable.map((e: any) => ({
              date: e.examDate || "Upcoming",
              day: e.examDay || e.day || "Scheduled",
              time: `${e.startTime || e.examTime || "10:00 AM"} – ${e.endTime || "01:00 PM"}`,
              code: e.subject?.subjectCode || "EXAM",
              name: e.subject?.subjectName || "Subject Examination",
              venue: e.roomNo || e.venue || "Main Examination Hall",
            }))
          );
        }
      } catch {
      } finally {
        setLoaded(true);
      }
    }
    loadExams();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            End Semester Examination Timetable
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Official examination schedule &amp; hall seating plan
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTicketOpen(true)}
          className="px-4 py-2 bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-bold rounded transition cursor-pointer"
        >
          Download Hall Ticket
        </button>
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-[#D9D4CA] text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Exam Date</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Course Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4 text-center">Hall / Venue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {loaded ? "No examinations scheduled for your semester yet." : "Loading timetable..."}
                  </td>
                </tr>
              ) : (
                exams.map((ex) => (
                  <tr key={`${ex.code}-${ex.date}`} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-[#141B24]">{ex.date}</td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{ex.day}</td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700">{ex.time}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#1B365D]">{ex.code}</td>
                    <td className="py-3 px-4 font-semibold text-[#141B24]">{ex.name}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-slate-100 text-slate-800 font-bold px-2.5 py-1 rounded-md border border-[#D9D4CA]">
                        {ex.venue}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {ticketOpen && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-lg w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">Provisional Exam Hall Ticket</h2>
              <button
                type="button"
                onClick={() => setTicketOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-[#F9F8F5] p-3 rounded border border-[#D9D4CA]">
                <div><span className="text-slate-500">Student:</span> <strong>{studentInfo.name}</strong></div>
                <div><span className="text-slate-500">Roll No:</span> <strong className="font-mono">{studentInfo.rollNo}</strong></div>
                <div><span className="text-slate-500">Program:</span> <strong>{studentInfo.program}</strong></div>
                <div><span className="text-slate-500">Term:</span> <strong className="font-mono">{studentInfo.semester}</strong></div>
              </div>
              <div className="divide-y divide-slate-100 border border-[#D9D4CA] rounded">
                {exams.length === 0 ? (
                  <div className="p-4 text-center text-slate-400">No exams listed.</div>
                ) : (
                  exams.map((ex) => (
                    <div key={ex.code} className="px-3 py-2 flex justify-between">
                      <span className="font-mono font-bold text-[#1B365D]">{ex.code}</span>
                      <span className="text-slate-800">{ex.name}</span>
                      <span className="text-slate-500 font-mono">{ex.date}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTicketOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void studentApi.downloadHallTicketPdf().catch(() => window.print())}
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
                >
                  Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
