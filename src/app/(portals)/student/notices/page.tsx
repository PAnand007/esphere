"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

interface StudentNoticeRow {
  id: number;
  title: string;
  date: string;
  category: string;
  desc: string;
  urgent: boolean;
}

export default function NoticesPage() {
  const [notices, setNotices] = useState<StudentNoticeRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadNotices() {
      try {
        const data = await studentApi.getNotices();
        if (Array.isArray(data)) {
          setNotices(
            data.map((n: any) => ({
              id: n.noticeId,
              title: n.title,
              date: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "Recent",
              category: n.category || (n.targetRole === "STUDENT" ? "Academic" : "Official"),
              desc: n.description || "",
              urgent: Boolean(n.urgent),
            }))
          );
        }
      } catch {
      } finally {
        setLoaded(true);
      }
    }
    loadNotices();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA]">
        <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
          Campus Circulars &amp; Official Notices
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Stay updated with administrative and academic announcements
        </p>
      </div>

      <div className="space-y-3">
        {notices.length === 0 ? (
          <div className="bg-white p-8 rounded border border-[#D9D4CA] text-center text-xs text-slate-400">
            {loaded ? "No notices published yet." : "Loading notices..."}
          </div>
        ) : (
          notices.map((n) => (
            <div key={n.id} className="bg-white p-5 rounded border border-[#D9D4CA] hover:border-blue-400 transition">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#1B365D] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-sm uppercase tracking-wider">
                    {n.category}
                  </span>
                  {n.urgent && (
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-sm uppercase tracking-wider">
                      Urgent
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400 font-medium font-mono">{n.date}</span>
              </div>
              <h2 className="text-sm font-bold text-[#141B24] mt-2">{n.title}</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.desc}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
