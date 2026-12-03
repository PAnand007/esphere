"use client";

import React, { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  CalendarIcon,
  ShieldCheckIcon,
  ArrowDownTrayIcon,
  XMarkIcon,
} from "@/components/Icons";
import { readLocal, writeLocal } from "@/lib/api";

interface FacultyNotice {
  id: number;
  title: string;
  category: "DUTY" | "MEETING" | "EXAM" | "CIRCULAR";
  date: string;
  issuedBy: string;
  summary: string;
  urgent: boolean;
  acknowledged: boolean;
  attachmentName?: string;
}

const INITIAL_NOTICES: FacultyNotice[] = [
  {
    id: 1,
    title: "End-Semester Theory Exam Invigilation Roster (Dec 2026)",
    category: "DUTY",
    date: "01 Nov 2026",
    issuedBy: "Office of the Controller of Examinations",
    summary:
      "All faculty members are assigned 4 invigilation slots for the upcoming End-Sem B.Tech exams. Reporting time is 30 mins prior to commencement at the Exam Control Cell (Block A).",
    urgent: true,
    acknowledged: false,
    attachmentName: "Invigilation_Roster_Dec2026.pdf",
  },
  {
    id: 2,
    title: "Department Board of Studies (BOS) Curriculum Review Meeting",
    category: "MEETING",
    date: "28 Oct 2026",
    issuedBy: "Head of Department (CSE)",
    summary:
      "Mandatory meeting on Friday at 3:30 PM in Conference Room 2 to finalize elective offerings for next academic year and review industry feedback on AI/ML curriculum.",
    urgent: false,
    acknowledged: true,
    attachmentName: "BOS_Agenda_Oct2026.pdf",
  },
  {
    id: 3,
    title: "Submission of Continuous Internal Evaluation (CIE-2) Marks",
    category: "EXAM",
    date: "24 Oct 2026",
    issuedBy: "Dean of Academic Affairs",
    summary:
      "Faculty members must freeze and upload all Mid-Term Test 2 and assignment scores into the ERP portal before November 10th, 5:00 PM without exception.",
    urgent: true,
    acknowledged: true,
  },
  {
    id: 4,
    title: "Annual Faculty Development Program (FDP) on Cloud Computing",
    category: "CIRCULAR",
    date: "18 Oct 2026",
    issuedBy: "Staff Welfare & Training Committee",
    summary:
      "Registrations are open for the 5-day AICTE-sponsored FDP on Cloud Infrastructure & Kubernetes. Travel allowance and duty leave approved for participating faculty.",
    urgent: false,
    acknowledged: false,
    attachmentName: "FDP_Registration_Brochure.pdf",
  },
];

export default function FacultyNoticesPage() {
  const [notices, setNotices] = useState<FacultyNotice[]>(INITIAL_NOTICES);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewNotice, setPreviewNotice] = useState<FacultyNotice | null>(null);

  useEffect(() => {
    const ackIds = readLocal<number[]>("edusphere_faculty_notices_ack", []);
    if (ackIds.length > 0) {
      Promise.resolve().then(() =>
        setNotices((prev) =>
          prev.map((n) => (ackIds.includes(n.id) ? { ...n, acknowledged: true } : n))
        )
      );
    }
  }, []);

  const handleAcknowledge = (id: number) => {
    setNotices((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, acknowledged: true } : n));
      writeLocal(
        "edusphere_faculty_notices_ack",
        updated.filter((n) => n.acknowledged).map((n) => n.id)
      );
      return updated;
    });
  };

  const filteredNotices = notices.filter((n) => {
    const matchesCategory = filterCategory === "ALL" || n.category === filterCategory;
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.issuedBy.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getBadgeStyle = (category: FacultyNotice["category"]) => {
    switch (category) {
      case "DUTY":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "MEETING":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "EXAM":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "CIRCULAR":
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Faculty Circulars &amp; Department Notices
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Official communications, invigilation duties, and academic deadlines.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg border border-slate-200">
            {notices.filter((n) => !n.acknowledged).length} Pending Acknowledgments
          </span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {["ALL", "DUTY", "MEETING", "EXAM", "CIRCULAR"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                filterCategory === cat
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat === "ALL" ? "All Circulars" : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search circulars, duties..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-900 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className={`bg-white rounded-xl border p-5 transition-shadow shadow-xs hover:shadow-sm ${
              notice.urgent ? "border-l-4 border-l-rose-500 border-slate-200" : "border-slate-200"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getBadgeStyle(
                    notice.category
                  )}`}
                >
                  {notice.category}
                </span>

                {notice.urgent && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500 text-white">
                    Action Required
                  </span>
                )}

                <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {notice.date}
                </span>
              </div>

              <span className="text-xs font-semibold text-slate-500">
                Issued by: <span className="text-slate-800">{notice.issuedBy}</span>
              </span>
            </div>

            <h2 className="text-base font-bold text-slate-900 mt-2">
              {notice.title}
            </h2>

            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {notice.summary}
            </p>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {notice.attachmentName ? (
                <button
                  type="button"
                  onClick={() => setPreviewNotice(notice)}
                  className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>{notice.attachmentName}</span>
                </button>
              ) : (
                <span className="text-xs text-slate-400">No attachments</span>
              )}

              <div className="flex items-center gap-2">
                {notice.acknowledged ? (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-md border border-emerald-200 flex items-center gap-1">
                    <ShieldCheckIcon className="w-4 h-4 text-emerald-600" />
                    Acknowledged
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAcknowledge(notice.id)}
                    className="text-xs font-bold px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Mark Acknowledged
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
            No notices match your current filters.
          </div>
        )}
      </div>

      {previewNotice && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-sm font-bold text-slate-900">{previewNotice.attachmentName}</h2>
              <button
                type="button"
                onClick={() => setPreviewNotice(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="font-bold text-slate-900">{previewNotice.title}</div>
              <div className="text-slate-500">Issued by {previewNotice.issuedBy} &bull; {previewNotice.date}</div>
              <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                {previewNotice.summary}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewNotice(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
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

