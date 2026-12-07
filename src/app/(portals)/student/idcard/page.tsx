"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export default function IDCardPage() {
  const [card, setCard] = useState<{
    name: string;
    rollNo: string;
    course: string;
    year: string;
    batch: string;
  } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const p = await studentApi.getProfile();
        if (p) {
          const yr = p.currentYear;
          setCard({
            name: p.user?.name || p.rollNo || "-",
            rollNo: p.rollNo || "-",
            course: p.course?.branch || p.course?.courseName || "Enrolled Program",
            year: yr
              ? `${yr}${yr === 1 ? "st" : yr === 2 ? "nd" : yr === 3 ? "rd" : "th"} Year`
              : "-",
            batch: p.batch || "-",
          });
        }
      } catch {
      }
    }
    loadProfile();
  }, []);

  const initials = card
    ? card.name
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "--"
    : "--";

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#141B24] tracking-tight">
          Digital Student Identity Card
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Valid for Library, Examination Hall, and Campus Security Access
        </p>
      </div>

      <div className="bg-white rounded border border-[#C9C3B8] overflow-hidden">
        <div className="bg-[#1B365D] text-white p-5 text-center border-b border-[#142947]">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-200">
            ABC Institute of Technology
          </div>
          <div className="text-base font-bold tracking-wide mt-0.5">
            STUDENT IDENTITY CARD
          </div>
        </div>

        <div className="p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-28 h-32 rounded-sm bg-[#F4F2ED] border border-[#C9C3B8] flex flex-col items-center justify-center text-slate-500 shrink-0">
            <div className="w-16 h-16 rounded-sm bg-[#E5E0D5] border border-[#D9D4CA] flex items-center justify-center font-bold text-lg text-[#1B365D]">
              {initials}
            </div>
            <span className="text-[10px] text-slate-600 font-semibold mt-2 uppercase tracking-wider">Portrait</span>
          </div>

          <div className="flex-1 space-y-2 text-xs text-center sm:text-left">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Student Name</span>
              <span className="text-base font-bold text-[#141B24]">{card ? card.name : "Loading..."}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Roll Number</span>
              <span className="font-mono font-bold text-[#1B365D] text-sm">{card ? card.rollNo : "—"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Course</span>
                <span className="font-bold text-[#141B24]">{card ? card.course : "—"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Academic Year</span>
                <span className="font-bold text-[#141B24]">{card ? card.year : "—"}</span>
              </div>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Academic Batch</span>
              <span className="font-medium text-slate-700 font-mono">{card ? card.batch : "—"}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#F9F8F5] px-6 py-4 border-t border-[#D9D4CA] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="font-mono font-bold text-[#141B24] tracking-wider">
            REG-ID: {card ? card.rollNo : "—"}
          </span>
          <span className="text-[11px] text-slate-600">
            Issuing Authority: Controller of Examinations &bull; ABC Institute
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => void studentApi.downloadIdCardPdf().catch(() => window.print())}
          className="erp-btn-primary px-5 py-2.5 text-xs font-bold"
        >
          Download PDF ID Card
        </button>
      </div>
    </div>
  );
}
