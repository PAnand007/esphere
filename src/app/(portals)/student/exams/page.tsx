"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { XMarkIcon } from "@/components/Icons";

const DEFAULT_EXAMS = [
  { date: "10 May 2026", day: "Saturday", time: "10:00 AM – 01:00 PM", code: "CS301", name: "Data Structures & Algorithms", venue: "Room 201" },
  { date: "14 May 2026", day: "Wednesday", time: "10:00 AM – 01:00 PM", code: "CS302", name: "Operating Systems", venue: "Room 201" },
  { date: "18 May 2026", day: "Sunday", time: "10:00 AM – 01:00 PM", code: "CS303", name: "Database Management Systems", venue: "Room 201" },
  { date: "22 May 2026", day: "Thursday", time: "10:00 AM – 01:00 PM", code: "CS304", name: "Computer Networks", venue: "Room 201" },
  { date: "26 May 2026", day: "Monday", time: "10:00 AM – 01:00 PM", code: "CS305", name: "Software Engineering", venue: "Room 201" },
];

export default function ExamsPage() {
  const [exams, setExams] = useState(DEFAULT_EXAMS);
  const [ticketOpen, setTicketOpen] = useState(false);

  useEffect(() => {
    async function loadExams() {
      try {
        const data = await studentApi.getExamTimetable(5);
        if (data && Array.isArray(data) && data.length > 0) {
          setExams(
            data.map((e: any) => ({
              date: e.examDate || "Upcoming",
              day: e.examDay || "Scheduled",
              time: `${e.startTime || "10:00 AM"} – ${e.endTime || "01:00 PM"}`,
              code: e.subject?.subjectCode || "EXAM",
              name: e.subject?.subjectName || "Subject Examination",
              venue: e.roomNo || "Main Examination Hall",
            }))
          );
        }
      } catch {
      }
    }
    loadExams();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            End Semester Examination Timetable
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Official examination schedule & hall seating plan &bull; Semester 5
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTicketOpen(true)}
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-xs transition cursor-pointer"
        >
          Download Hall Ticket
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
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
              {exams.map((ex) => (
                <tr key={ex.code} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{ex.date}</td>
                  <td className="py-3 px-4 text-slate-600 font-medium">{ex.day}</td>
                  <td className="py-3 px-4 font-mono font-medium text-slate-700">{ex.time}</td>
                  <td className="py-3 px-4 font-mono font-bold text-blue-700">{ex.code}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{ex.name}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-slate-100 text-slate-800 font-bold px-2.5 py-1 rounded-md border border-slate-200">
                      {ex.venue}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {ticketOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-sm font-bold text-slate-900">Provisional Exam Hall Ticket</h2>
              <button
                type="button"
                onClick={() => setTicketOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div><span className="text-slate-500">Student:</span> <strong>Rahul Sharma</strong></div>
                <div><span className="text-slate-500">Roll No:</span> <strong className="font-mono">21CS1005</strong></div>
                <div><span className="text-slate-500">Program:</span> <strong>B.Tech CSE (Sem 5)</strong></div>
                <div><span className="text-slate-500">Seat No:</span> <strong className="font-mono">LH-201-14</strong></div>
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {exams.map((ex) => (
                  <div key={ex.code} className="px-3 py-2 flex justify-between">
                    <span className="font-mono font-bold text-blue-700">{ex.code}</span>
                    <span className="text-slate-800">{ex.name}</span>
                    <span className="text-slate-500 font-mono">{ex.date}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTicketOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 text-xs font-bold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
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
