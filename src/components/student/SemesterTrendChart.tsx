"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export function SemesterTrendChart() {
  const [trend, setTrend] = useState<
    Array<{ sem: string; pct: number; current: boolean; upcoming: boolean }>
  >([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    studentApi
      .getAttendanceTrend()
      .then((data) => {
        if (Array.isArray(data)) setTrend(data);
      })
      .catch(() => {
      })
      .finally(() => setLoaded(true));
  }, []);

  const currentItem = trend.find((t) => t.current);

  return (
    <div className="erp-panel p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="pb-3.5 border-b border-[#ECE9E2]">
          <h2 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
            Term-wise Attendance Progression
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Recorded percentage per academic semester (75% examination eligibility line)
          </p>
        </div>

        <div className="pt-8 pb-4">
          <div className="h-44 w-full flex items-end justify-between gap-2 sm:gap-4 px-2 border-b border-[#D9D4CA] relative">
            <div
              className="absolute w-full border-b border-dashed border-red-600/70 z-10 pointer-events-none"
              style={{ bottom: "75%" }}
            >
              <span className="absolute right-0 -top-4 text-[10px] font-bold text-red-700 bg-white px-1">
                75% Min
              </span>
            </div>

            {trend.length === 0 ? (
              <div className="w-full text-center self-center text-xs text-slate-500">
                {loaded ? "No semester attendance history recorded." : "Loading term history..."}
              </div>
            ) : (
              trend.map((item) => (
                <div key={item.sem} className="flex-1 flex flex-col items-center h-full justify-end">
                  <div className="text-[11px] font-mono font-semibold text-slate-700 mb-1">
                    {item.upcoming ? "—" : `${item.pct}%`}
                  </div>
                  <div
                    className={`w-full max-w-[34px] rounded-t-xs ${
                      item.upcoming
                        ? "bg-[#EFECE5] border border-dashed border-[#C9C3B8]"
                        : item.current
                        ? "bg-[#1B365D]"
                        : "bg-[#9AA8BA]"
                    }`}
                    style={{ height: item.upcoming ? "10%" : `${Math.min(100, item.pct)}%` }}
                  />
                  <span className="text-[11px] font-semibold text-slate-700 mt-2">
                    {item.sem}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-3 p-3 erp-panel-muted text-xs text-slate-700 flex items-center justify-between">
          <span>
            Active Term: <strong>{currentItem ? currentItem.sem : "—"}</strong>
          </span>
          <span className="text-[#1B365D] font-bold font-mono">
            {currentItem ? `${currentItem.pct}% Recorded` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
