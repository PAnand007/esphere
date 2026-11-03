"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export function SummaryMetrics() {
  const [metrics, setMetrics] = useState({
    attendance: "82%",
    marks: "78%",
    backlogs: "02",
    pendingFee: "₹ 5,250",
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await studentApi.getDashboard();
        if (data) {
          setMetrics({
            attendance: data.overallAttendancePct ? `${data.overallAttendancePct}%` : "82%",
            marks: data.internalMarksPct ? `${data.internalMarksPct}%` : "78%",
            backlogs: data.activeBacklogsCount !== undefined ? String(data.activeBacklogsCount).padStart(2, "0") : "02",
            pendingFee: data.pendingFeeAmount ? `₹ ${data.pendingFeeAmount.toLocaleString("en-IN")}` : "₹ 5,250",
          });
        }
      } catch {
        // Fallback
      }
    }
    loadDashboard();
  }, []);

  const summaryCards = [
    {
      title: "Attendance Overall",
      value: metrics.attendance,
      subtitle: "Theory 78% • Practical 86%",
      badge: "Above 75% Required",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    },
    {
      title: "Internal Marks",
      value: metrics.marks,
      subtitle: "Avg 39/50 across 5 subjects",
      badge: "Distinction Track",
      badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    },
    {
      title: "Active Backlogs",
      value: metrics.backlogs,
      subtitle: "CS201 (Math), CS204 (Circuits)",
      badge: "Exam Reg Open",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    },
    {
      title: "Pending Fee Due",
      value: metrics.pendingFee,
      subtitle: "3rd Installment due 30 Nov",
      badge: "Pay Online Available",
      badgeColor: "bg-red-100 text-red-800 border-red-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {summaryCards.map((card) => (
        <div
          key={card.title}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {card.title}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${card.badgeColor}`}
            >
              {card.badge}
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {card.value}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            {card.subtitle}
          </div>
        </div>
      ))}
    </div>
  );
}

