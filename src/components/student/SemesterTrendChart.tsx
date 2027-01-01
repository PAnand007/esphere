"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export function SemesterTrendChart() {
  const [trend, setTrend] = useState<
    Array<{ sem: string; pct: number; current: boolean; upcoming: boolean }>
  >([]);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    studentApi
      .getAttendanceTrend()
      .then((data) => {
        if (Array.isArray(data)) setTrend(data);
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load term history."
        );
      })
      .finally(() => setLoaded(true));
  }, []);

  const currentItem = trend.find((t) => t.current);

  return (
    <div className="erp-panel p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="pb-3.5 border-b border-line-subtle">
          <h2 className="text-sm font-bold text-ink uppercase tracking-wide">
            Term Attendance Record
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Recorded percentage per semester (75% examination line)
          </p>
        </div>

        <div className="pt-8 pb-4">
          <div className="h-44 w-full flex items-end justify-between gap-2 sm:gap-4 px-2 border-b border-line relative">
            <div
              className="absolute w-full border-b border-dashed border-err/75 z-10 pointer-events-none"
              style={{ bottom: "75%" }}
            >
              <span className="absolute right-0 -top-4 text-[10px] font-bold text-err bg-surface px-1">
                75% Min
              </span>
            </div>

            {errorMsg ? (
              <div role="alert" className="w-full text-center self-center text-xs text-err font-medium">
                {errorMsg}
              </div>
            ) : trend.length === 0 ? (
              <div className="w-full text-center self-center text-xs text-ink-muted">
                {loaded
                  ? "No semester attendance history recorded."
                  : "Loading term history..."}
              </div>
            ) : (
              trend.map((item) => (
                <div
                  key={item.sem}
                  className="flex-1 flex flex-col items-center h-full justify-end"
                >
                  <div className="text-[11px] font-mono font-semibold text-ink-muted mb-1">
                    {item.upcoming ? "—" : `${item.pct}%`}
                  </div>
                  <div
                    className={`w-full max-w-[34px] rounded-t-xs ${
                      item.upcoming
                        ? "bg-surface-muted border border-dashed border-line-strong"
                        : item.current
                        ? "bg-accent"
                        : "bg-line-strong"
                    }`}
                    style={{
                      height: item.upcoming
                        ? "10%"
                        : `${Math.min(100, item.pct)}%`,
                    }}
                  />
                  <span className="text-[11px] font-semibold text-ink-muted mt-2">
                    {item.sem}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-3 p-3 erp-panel-muted text-xs text-ink-muted flex items-center justify-between">
          <span>
            Active Term:{" "}
            <strong className="text-ink">
              {currentItem ? currentItem.sem : "—"}
            </strong>
          </span>
          <span className="text-accent font-bold font-mono">
            {currentItem ? `${currentItem.pct}%` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
