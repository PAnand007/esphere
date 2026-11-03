import React from "react";

export function SemesterTrendChart() {
  const semesterTrend = [
    { sem: "Sem 1", pct: 75, height: 75 },
    { sem: "Sem 2", pct: 80, height: 80 },
    { sem: "Sem 3", pct: 70, height: 70 },
    { sem: "Sem 4", pct: 85, height: 85 },
    { sem: "Sem 5", pct: 82, height: 82, current: true },
    { sem: "Sem 6", pct: 0, height: 0, upcoming: true },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">
            Semester Attendance Trend
          </h2>
          <p className="text-xs text-slate-500">
            Progression across all academic terms
          </p>
        </div>

        {/* Native Accessible Bar Chart */}
        <div className="pt-8 pb-4">
          <div className="h-48 w-full flex items-end justify-between gap-2 sm:gap-4 px-2 border-b border-slate-200 relative">
            {/* Dotted 75% threshold guide line */}
            <div
              className="absolute w-full border-b border-dashed border-red-400 z-10 pointer-events-none"
              style={{ bottom: "75%" }}
            >
              <span className="absolute right-0 -top-4 text-[10px] font-bold text-red-600 bg-white px-1">
                75% Mandatory
              </span>
            </div>

            {semesterTrend.map((item) => (
              <div key={item.sem} className="flex-1 flex flex-col items-center h-full justify-end group">
                <div className="text-[11px] font-bold text-slate-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.upcoming ? "-" : `${item.pct}%`}
                </div>
                <div
                  className={`w-full max-w-[36px] rounded-t-md transition-all ${
                    item.upcoming
                      ? "bg-slate-200 border border-dashed border-slate-300"
                      : item.current
                      ? "bg-blue-600 shadow-xs"
                      : "bg-slate-300 group-hover:bg-blue-400"
                  }`}
                  style={{ height: item.upcoming ? "10%" : `${item.height}%` }}
                />
                <span className="text-[11px] font-semibold text-slate-600 mt-2">
                  {item.sem}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Note */}
        <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
          <span>Current Term: <strong>Semester 5</strong></span>
          <span className="text-blue-700 font-bold">82.0% Overall</span>
        </div>
      </div>
    </div>
  );
}

