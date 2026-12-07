import { Metadata } from "next";
import { StudentWelcomeBanner } from "@/components/student/StudentWelcomeBanner";
import { SummaryMetrics } from "@/components/student/SummaryMetrics";
import { AttendanceOverview } from "@/components/student/AttendanceOverview";
import { SemesterTrendChart } from "@/components/student/SemesterTrendChart";
import { TodaySchedule } from "@/components/student/TodaySchedule";
import { QuickAccessGrid } from "@/components/student/QuickAccessGrid";

export const metadata: Metadata = {
  title: "Student Dashboard | College ERP Portal",
  description: "Academic progress, attendance metrics, exam timetables, and student resources.",
};

export default function StudentDashboardPage() {
  return (
    <div className="space-y-6">
      <StudentWelcomeBanner />

      <SummaryMetrics />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AttendanceOverview />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <SemesterTrendChart />
          <TodaySchedule />
        </div>
      </div>

      <QuickAccessGrid />
    </div>
  );
}

