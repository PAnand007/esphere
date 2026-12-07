"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export function SummaryMetrics() {
  const [metrics, setMetrics] = useState<{
    attendance: string;
    marks: string;
    backlogs: string;
    pendingFee: string;
    attOk: boolean;
    hasDue: boolean;
  } | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await studentApi.getDashboard();
        if (data) {
          const att = data.overallAttendancePct ?? 0;
          const due = data.pendingFeeAmount ?? 0;
          setMetrics({
            attendance: `${att}%`,
            marks: `${data.internalMarksPct ?? 0}%`,
            backlogs: String(data.activeBacklogsCount ?? 0).padStart(2, "0"),
            pendingFee: `₹ ${due.toLocaleString("en-IN")}`,
            attOk: att >= 75,
            hasDue: due > 0,
          });
        }
      } catch {
      }
    }
    loadDashboard();
  }, []);

  const summaryCards = [
    {
      title: "Attendance Aggregate",
      value: metrics ? metrics.attendance : "—",
      subtitle: metrics && !metrics.attOk ? "Below 75% exam eligibility minimum" : "Theory & lab lectures combined",
      warn: Boolean(metrics && !metrics.attOk),
    },
    {
      title: "Internal Assessment",
      value: metrics ? metrics.marks : "—",
      subtitle: "Weighted CIE & assignments aggregate",
      warn: false,
    },
    {
      title: "Uncleared Backlogs",
      value: metrics ? metrics.backlogs : "—",
      subtitle: "Subjects registered for repeat exam",
      warn: Boolean(metrics && Number(metrics.backlogs) > 0),
    },
    {
      title: "Outstanding Fee Due",
      value: metrics ? metrics.pendingFee : "—",
      subtitle: metrics && metrics.hasDue ? "Current semester installment balance" : "All scheduled dues cleared",
      warn: Boolean(metrics && metrics.hasDue),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#D9D4CA] rounded bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#D9D4CA]">
      {summaryCards.map((card) => (
        <div key={card.title} className="p-5">
          <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
            {card.title}
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#141B24] mt-1.5 font-mono">
            {card.value}
          </div>
          <div
            className={`text-xs mt-1.5 ${
              card.warn ? "text-amber-800 font-semibold" : "text-slate-500"
            }`}
          >
            {card.subtitle}
          </div>
        </div>
      ))}
    </div>
  );
}
