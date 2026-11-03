import { Metadata } from "next";
import { SummaryMetrics } from "@/components/student/SummaryMetrics";
import { AttendanceOverview } from "@/components/student/AttendanceOverview";
import { SemesterTrendChart } from "@/components/student/SemesterTrendChart";
import { TodaySchedule } from "@/components/student/TodaySchedule";
import { QuickAccessGrid } from "@/components/student/QuickAccessGrid";
import { BellIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Student Dashboard | College ERP Portal",
  description: "Academic progress, attendance metrics, exam timetables, and student resources.",
};

export default function StudentDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome Greeting Banner (Matches Blueprint 1.2) */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Hello, Rahul Sharma
            </h1>
            <span className="bg-blue-100 text-blue-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              Active Student
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            B.Tech in Computer Science & Engineering &bull; 3rd Year (Semester 5) &bull; Batch 2024–2028
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          Roll No: <span className="font-mono text-slate-900 font-bold">21CS1005</span>
        </div>
      </div>

      {/* Urgent Announcement Alert */}
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
        <BellIcon className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
        <div className="flex-1 text-xs">
          <div className="font-bold text-amber-900">
            Mid-Semester Examination Schedule Published
          </div>
          <div className="text-amber-800 mt-0.5 leading-relaxed">
            Examinations commence from 15th November 2026. Hall tickets will be released on your portal after fee clearance.
          </div>
        </div>
        <a
          href="#exam-dates"
          className="text-xs font-bold text-amber-900 underline hover:text-amber-950 shrink-0"
        >
          View Timetable
        </a>
      </div>

      {/* 4 Summary Cards Component */}
      <SummaryMetrics />

      {/* Middle Section: Attendance Overview + Semester Graph & Today Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AttendanceOverview />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <SemesterTrendChart />
          <TodaySchedule />
        </div>
      </div>

      {/* Bottom Section: Quick Access Grid Component */}
      <QuickAccessGrid />
    </div>
  );
}

