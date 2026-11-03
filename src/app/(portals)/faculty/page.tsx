import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Faculty Dashboard | College ERP Portal",
  description: "Faculty lecture schedules, attendance marking, and internal grading.",
};

export default function FacultyDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Faculty Workspace &bull; Dr. Anita Verma
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Department of Computer Science & Engineering &bull; Employee ID: FAC-204
            </p>
          </div>
          <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full border border-indigo-200">
            Faculty Access
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Assigned Subjects</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">03 Courses</div>
          <span className="text-xs text-slate-500 mt-1 block">CS302, CS401, CS303P</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Today&apos;s Lectures</span>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">02 Classes</div>
          <span className="text-xs text-slate-500 mt-1 block">11:15 AM (OS), 03:00 PM (Lab)</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Pending Attendance</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">01 Batch</div>
          <span className="text-xs text-slate-500 mt-1 block">CSE 3rd Year (Sec A)</span>
        </div>
      </div>
    </div>
  );
}

