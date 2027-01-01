"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export function TodaySchedule() {
  const [schedule, setSchedule] = useState<
    Array<{ time: string; subject: string; room: string; teacher: string }>
  >([]);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    studentApi
      .getSchedule()
      .then((data) => {
        if (Array.isArray(data)) setSchedule(data);
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load class schedule."
        );
      })
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="erp-panel p-5 sm:p-6">
      <div className="pb-3 mb-3 border-b border-line-subtle">
        <h2 className="text-sm font-bold text-ink uppercase tracking-wide">
          Scheduled Classes
        </h2>
      </div>
      <div className="divide-y divide-line-subtle">
        {errorMsg ? (
          <div role="alert" className="py-4 text-center text-xs text-err font-medium">
            {errorMsg}
          </div>
        ) : schedule.length === 0 ? (
          <div className="py-4 text-center text-xs text-ink-muted">
            {loaded
              ? "No classes scheduled for this term."
              : "Loading class schedule..."}
          </div>
        ) : (
          schedule.map((cls) => (
            <div
              key={`${cls.time}-${cls.subject}`}
              className="py-2.5 flex items-center justify-between text-xs gap-3"
            >
              <div>
                <div className="font-bold text-ink">{cls.subject}</div>
                <div className="text-[11px] text-ink-muted mt-0.5">
                  {cls.room} &bull; {cls.teacher}
                </div>
              </div>
              <span className="font-mono text-[11px] font-semibold text-accent shrink-0">
                {cls.time}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
