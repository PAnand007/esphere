"use client";

import React, { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  CalendarIcon,
  ShieldCheckIcon,
  ArrowDownTrayIcon,
  XMarkIcon,
} from "@/components/Icons";
import { facultyApi } from "@/lib/api";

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

export default function FacultyNoticesPage() {
  const [notices, setNotices] = useState<FacultyNotice[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewNotice, setPreviewNotice] = useState<FacultyNotice | null>(null);

  useEffect(() => {
    facultyApi
      .getNotices()
      .then((data) => {
        if (Array.isArray(data)) setNotices(data);
      })
      .catch(() => {
      })
      .finally(() => setLoaded(true));
  }, []);

  const handleAcknowledge = async (id: number) => {
    try {
      const updated = await facultyApi.acknowledgeNotice(id);
      setNotices((prev) => prev.map((n) => (n.id === id ? updated : n)));
    } catch {
    }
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
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Faculty Circulars &amp; Department Notices
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Official communications, invigilation duties, and academic deadlines.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 bg-slate-100 text-slate-700 rounded border border-[#D9D4CA]">
            {notices.filter((n) => !n.acknowledged).length} Pending Acknowledgments
          </span>
        </div>
      </div>

      <div className="bg-white p-4 rounded border border-[#D9D4CA] flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {["ALL", "DUTY", "MEETING", "EXAM", "CIRCULAR"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`text-xs font-bold px-3 py-1.5 rounded border transition-colors cursor-pointer ${
                filterCategory === cat
                  ? "bg-[#1B365D] text-white border-[#1B365D]"
                  : "bg-white text-slate-600 border-[#D9D4CA] hover:bg-[#F9F8F5]"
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
            className="w-full text-xs bg-[#F9F8F5] border border-[#D9D4CA] rounded pl-9 pr-3 py-2 text-[#141B24] focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#1B365D]"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className={`bg-white rounded border p-5 hover: ${
              notice.urgent ? "border-l-4 border-l-rose-500 border-[#D9D4CA]" : "border-[#D9D4CA]"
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

            <h2 className="text-base font-bold text-[#141B24] mt-2">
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
                  className="flex items-center gap-1.5 text-xs text-[#1B365D] hover:text-blue-800 font-medium cursor-pointer"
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
                    className="text-xs font-bold px-3 py-1.5 bg-[#1B365D] text-white rounded-md hover:bg-[#142947] transition-colors cursor-pointer"
                  >
                    Mark Acknowledged
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="bg-white p-8 rounded border border-[#D9D4CA] text-center text-slate-500 text-xs">
            {loaded ? "No notices match your current filters." : "Loading faculty notices..."}
          </div>
        )}
      </div>

      {previewNotice && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">{previewNotice.attachmentName}</h2>
              <button
                type="button"
                onClick={() => setPreviewNotice(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="font-bold text-[#141B24]">{previewNotice.title}</div>
              <div className="text-slate-500">Issued by {previewNotice.issuedBy} &bull; {previewNotice.date}</div>
              <p className="text-slate-700 leading-relaxed bg-[#F9F8F5] p-3 rounded border border-[#D9D4CA]">
                {previewNotice.summary}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewNotice(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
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
