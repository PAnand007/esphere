import React from "react";
import { ClockIcon } from "@/components/Icons";

export function TodaySchedule() {
  const todaysSchedule = [
    { time: "10:00 AM – 11:00 AM", subject: "Data Structures (CS301)", room: "Room 201", teacher: "Prof. K. Rao" },
    { time: "11:15 AM – 12:15 PM", subject: "Operating Systems (CS302)", room: "Room 204", teacher: "Dr. Anita Verma" },
    { time: "01:30 PM – 03:30 PM", subject: "DBMS Practical Lab (CS303P)", room: "Lab 3 (Ground Floor)", teacher: "Prof. S. Sen" },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <ClockIcon className="w-4 h-4 text-blue-700" />
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Today&apos;s Class Schedule
        </h3>
      </div>
      <div className="space-y-2">
        {todaysSchedule.map((cls) => (
          <div
            key={cls.time}
            className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
          >
            <div>
              <div className="font-bold text-slate-900">{cls.subject}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{cls.room} &bull; {cls.teacher}</div>
            </div>
            <span className="font-mono text-[11px] font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 shrink-0">
              {cls.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

