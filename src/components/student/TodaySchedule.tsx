"use client";

import React, { useState, useEffect } from "react";
import { studentApi } from "@/lib/api";

export function TodaySchedule() {
  const [schedule, setSchedule] = useState<
    Array<{ time: string; subject: string; room: string; teacher: string }>
  >([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    studentApi
      .getSchedule()
      .then((data) => {
        if (Array.isArray(data)) setSchedule(data);
      })
      .catch(() => {
      })
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="erp-panel p-5 sm:p-6">
      <div className="pb-3 mb-3 border-b border-[#ECE9E2]">
        <h3 className="text-sm font-bold text-[#141B24] uppercase tracking-wide">
          Scheduled Classes
        </h3>
      </div>
      <div className="space-y-2">
        {schedule.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500">
            {loaded ? "No classes scheduled for this term." : "Loading class schedule..."}
          </div>
        ) : (
          schedule.map((cls) => (
            <div
              key={`${cls.time}-${cls.subject}`}
              className="p-3 rounded-sm bg-[#F9F8F5] border border-[#DFDBD2] flex items-center justify-between text-xs gap-2"
            >
              <div>
                <div className="font-bold text-[#141B24]">{cls.subject}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {cls.room} &bull; {cls.teacher}
                </div>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#1B365D] bg-white px-2.5 py-1 rounded-sm border border-[#D9D4CA] shrink-0">
                {cls.time}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
