"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
            program:
              profile.course?.branch ||
              profile.course?.courseName ||
              "B.Tech",
            semester: profile.currentSemester
              ? `Sem ${profile.currentSemester}`
              : "-",
          });
        }
        if (Array.isArray(timetable)) {
          setExams(
            timetable.map((e: any) => ({
              date: e.examDate || "Upcoming",
              day: e.examDay || e.day || "Scheduled",
              time: `${e.startTime || e.examTime || "10:00 AM"} – ${
                e.endTime || "01:00 PM"
              }`,
              code: e.subject?.subjectCode || "EXAM",
              name: e.subject?.subjectName || "Subject Examination",
              venue: e.roomNo || e.venue || "Main Examination Hall",
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load examination schedule."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadExams();
  }, []);

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Examination Schedule
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Scheduled examination dates, times, and assigned rooms
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTicketOpen(true)}
          className="erp-btn-primary px-4 py-2 text-xs font-bold"
        >
          Hall Ticket
        </button>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-ledger">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="py-3 px-4">Exam Date</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Course Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4">Hall / Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No examinations scheduled for your semester."
                      : "Loading examination timetable..."}
                  </td>
                </tr>
              ) : (
                exams.map((ex) => (
                  <tr
                    key={`${ex.code}-${ex.date}`}
                    className="hover:bg-surface-muted"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-ink">
                      {ex.date}
                    </td>
                    <td className="py-3 px-4 text-ink-muted">{ex.day}</td>
                    <td className="py-3 px-4 font-mono text-ink-muted">
                      {ex.time}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-accent">
                      {ex.code}
                    </td>
                    <td className="py-3 px-4 font-semibold text-ink">
                      {ex.name}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink-muted">
                      {ex.venue}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={ticketOpen}
        onClose={() => setTicketOpen(false)}
        title="Provisional Exam Hall Ticket"
        maxWidthClass="max-w-lg"
      >
        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-2 erp-panel-muted p-3">
            <div>
              <span className="text-ink-muted">Student:</span>{" "}
              <strong className="text-ink">{studentInfo.name}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Roll No:</span>{" "}
              <strong className="font-mono text-ink">
                {studentInfo.rollNo}
              </strong>
            </div>
            <div>
              <span className="text-ink-muted">Program:</span>{" "}
              <strong className="text-ink">{studentInfo.program}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Term:</span>{" "}
              <strong className="font-mono text-ink">
                {studentInfo.semester}
              </strong>
            </div>
          </div>
          <div className="divide-y divide-line-subtle border border-line rounded-sm">
            {exams.length === 0 ? (
              <div className="p-4 text-center text-ink-muted">
                No exams listed.
              </div>
            ) : (
              exams.map((ex) => (
                <div
                  key={ex.code}
                  className="px-3 py-2 flex justify-between gap-2"
                >
                  <span className="font-mono font-bold text-accent">
                    {ex.code}
                  </span>
                  <span className="text-ink flex-1">{ex.name}</span>
                  <span className="text-ink-muted font-mono">{ex.date}</span>
                </div>
              ))
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTicketOpen(false)}
              className="erp-btn-secondary px-4 py-2 text-xs font-semibold"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() =>
                void studentApi
                  .downloadHallTicketPdf()
                  .catch(() => window.print())
              }
              className="erp-btn-primary px-4 py-2 text-xs font-bold"
            >
              Download PDF
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
