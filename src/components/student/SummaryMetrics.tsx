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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load student summary."
        );
      }
    }
    void loadDashboard();
  }, []);

  if (errorMsg) {
    return (
      <div role="alert" className="p-3.5 erp-stamp-err rounded-sm text-xs font-semibold">
        {errorMsg}
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Attendance Aggregate",
      value: metrics ? metrics.attendance : "—",
      subtitle:
        metrics && !metrics.attOk
          ? "Below 75% exam minimum"
          : "Theory and lab lectures",
      warn: Boolean(metrics && !metrics.attOk),
    },
    {
      title: "Internal Marks",
      value: metrics ? metrics.marks : "—",
      subtitle: "Continuous internal evaluation",
      warn: false,
    },
    {
      title: "Active Backlogs",
      value: metrics ? metrics.backlogs : "—",
      subtitle: "Subjects due for repeat exam",
      warn: Boolean(metrics && Number(metrics.backlogs) > 0),
    },
    {
      title: "Outstanding Fee Due",
      value: metrics ? metrics.pendingFee : "—",
      subtitle:
        metrics && metrics.hasDue ? "Pending fee balance" : "All dues settled",
      warn: Boolean(metrics && metrics.hasDue),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
      {summaryCards.map((card) => (
        <div key={card.title} className="p-5">
          <div className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            {card.title}
          </div>
          <div className="text-2xl font-bold text-ink mt-1.5 font-mono">
            {card.value}
          </div>
          <div
            className={`text-xs mt-1.5 ${
              card.warn ? "text-warn font-semibold" : "text-ink-muted"
            }`}
          >
            {card.subtitle}
          </div>
        </div>
      ))}
    </div>
  );
}
