"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

const DEFAULT_NOTICES = [
  { title: "Summer Internship & Industrial Training Program", date: "23 May 2026", category: "Academic", desc: "Mandatory 6-week summer internship registration is open for all 3rd Year engineering students. Submit company letter." },
  { title: "Mid Semester Examination Schedule Published", date: "22 May 2026", category: "Academic", desc: "Mid-term examinations commence from 5th June 2026. Hall tickets available after clearance of dues." },
  { title: "Annual Technical Symposium & Hackathon 2026", date: "20 May 2026", category: "Events", desc: "Register your team for HackTech 2026. Cash prizes and industry mentorship for top 3 projects." },
  { title: "Central Library Extended Timing Update", date: "18 May 2026", category: "General", desc: "Central Library reading room will remain open until 10:00 PM on weekdays in view of upcoming exams." },
];

export default function NoticesPage() {
  const [notices, setNotices] = useState(DEFAULT_NOTICES);

  useEffect(() => {
    async function loadNotices() {
      try {
        const data = await studentApi.getNotices();
        if (data && Array.isArray(data) && data.length > 0) {
          setNotices(
            data.map((n: any) => ({
              title: n.title,
              date: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "Recent",
              category: n.targetRole === "STUDENT" ? "Academic" : "Official",
              desc: n.description || "",
            }))
          );
        }
      } catch {
        // Fallback
      }
    }
    loadNotices();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Campus Circulars & Official Notices
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Stay updated with administrative and academic announcements
        </p>
      </div>

      <div className="space-y-3">
        {notices.map((n) => (
          <div key={n.title} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-400 transition">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {n.category}
              </span>
              <span className="text-xs text-slate-400 font-medium font-mono">{n.date}</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900 mt-2">{n.title}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

