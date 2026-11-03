"use client";

import React from "react";
import Link from "next/link";
import {
  AcademicCapIcon,
  UserIcon,
  ClipboardDocumentListIcon,
  DocumentCheckIcon,
} from "@/components/Icons";

export default function HodDashboardPage() {
  const hodStats = [
    { label: "Department Students", val: "720", sub: "CSE Sem 1 through Sem 8", color: "text-blue-700" },
    { label: "Department Faculty", val: "48", sub: "32 Professors, 16 Labs", color: "text-indigo-700" },
    { label: "Active Sections", val: "12 Batches", sub: "Sec A, B, C across years", color: "text-emerald-700" },
    { label: "Attendance Compliance", val: "88.6%", sub: "Above 75% mandatory norm", color: "text-purple-700" },
  ];

  const facultyApprovals = [
    { faculty: "Dr. Anita Verma", course: "Operating Systems (CS302)", type: "CIE-2 Marks Freezing", status: "PENDING" },
    { faculty: "Prof. Vikram Sen", course: "Embedded Systems (EC304)", type: "Duty Leave Application", status: "APPROVED" },
    { faculty: "Dr. Sunita Kulkarni", course: "Cloud Architecture (IT402)", type: "Syllabus Variance Report", status: "PENDING" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Department Executive Workspace &bull; Dr. R. Ramanujan
            </h1>
            <span className="bg-indigo-100 text-indigo-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-200 uppercase">
              HOD Access
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Department of Computer Science &amp; Engineering &bull; Employee ID: HOD-CSE-01
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="text-xs font-semibold px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
          >
            Review Attendance
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {hodStats.map((st) => (
          <div key={st.label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{st.label}</span>
            <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${st.color}`}>{st.val}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">{st.sub}</span>
          </div>
        ))}
      </div>

      {/* Approvals Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Pending Faculty Academic Submissions
          </h2>
          <span className="text-xs text-slate-500">Odd Semester 2026-27</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Subject / Course</th>
                <th className="px-4 py-3">Submission Type</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {facultyApprovals.map((appr, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-bold text-slate-900">{appr.faculty}</td>
                  <td className="px-4 py-3 text-slate-700">{appr.course}</td>
                  <td className="px-4 py-3 text-slate-600">{appr.type}</td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        appr.status === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {appr.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                    >
                      Review &amp; Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

