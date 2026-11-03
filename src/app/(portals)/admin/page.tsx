"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  UserIcon,
  AcademicCapIcon,
  DocumentCheckIcon,
  CreditCardIcon,
  BellIcon,
  ShieldCheckIcon,
  ClockIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";

export default function AdminDashboardPage() {
  const [selectedTerm] = useState("Odd Semester 2026-27");
  const [dashboardData, setDashboardData] = useState<{
    totalStudents: string;
    totalFaculty: string;
    activeCourses: string;
    totalRevenue: string;
    efficiency: string;
  }>({
    totalStudents: "2,450",
    totalFaculty: "210",
    activeCourses: "48",
    totalRevenue: "₹ 2.35 Cr",
    efficiency: "82.4%",
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await adminApi.getDashboard();
        if (data) {
          setDashboardData({
            totalStudents: data.totalStudents ? data.totalStudents.toLocaleString("en-IN") : "2,450",
            totalFaculty: data.totalFaculty ? data.totalFaculty.toLocaleString("en-IN") : "210",
            activeCourses: data.activeCourses ? data.activeCourses.toString() : "48",
            totalRevenue: data.totalFeeRevenue ? `₹ ${(data.totalFeeRevenue / 10000000).toFixed(2)} Cr` : "₹ 2.35 Cr",
            efficiency: data.collectionEfficiency ? `${data.collectionEfficiency}%` : "82.4%",
          });
        }
      } catch {
        // Fallback to initial defaults
      }
    }
    loadDashboard();
  }, []);

  const adminStats = [
    {
      title: "Total Students",
      value: dashboardData.totalStudents,
      sub: "+180 enrolled this academic year",
      color: "text-blue-700",
      bgColor: "bg-blue-50",
      icon: UserIcon,
      href: "/admin/students",
    },
    {
      title: "Faculty & Staff",
      value: dashboardData.totalFaculty,
      sub: "8 Departments, 14 Lab Instructors",
      color: "text-indigo-700",
      bgColor: "bg-indigo-50",
      icon: AcademicCapIcon,
      href: "/admin/faculty",
    },
    {
      title: "Active Courses",
      value: dashboardData.activeCourses,
      sub: "B.Tech, M.Tech, MCA programs",
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
      icon: DocumentCheckIcon,
      href: "/admin/academics",
    },
    {
      title: "Fee Collection (YTD)",
      value: dashboardData.totalRevenue,
      sub: `${dashboardData.efficiency} collection efficiency`,
      color: "text-purple-700",
      bgColor: "bg-purple-50",
      icon: CreditCardIcon,
      href: "/admin/fees",
    },
  ];

  const departmentMetrics = [
    { name: "Computer Science & Engineering", students: 720, faculty: 48, hod: "Dr. R. Ramanujan", perf: "94%" },
    { name: "Electronics & Communication", students: 510, faculty: 36, hod: "Dr. S. K. Nair", perf: "91%" },
    { name: "Information Technology", students: 430, faculty: 30, hod: "Dr. Meenakshi Sundaram", perf: "93%" },
    { name: "Mechanical Engineering", students: 410, faculty: 32, hod: "Dr. B. K. Sengupta", perf: "87%" },
    { name: "Civil Engineering", students: 380, faculty: 28, hod: "Dr. H. P. Joshi", perf: "85%" },
  ];

  const recentAuditEvents = [
    { time: "10 mins ago", actor: "Prof. Anita Verma", action: "Submitted CIE-2 Marks for CS302 (64 students)", status: "Approved" },
    { time: "42 mins ago", actor: "Accountant Office", action: "Processed 18 online tuition fee receipts (₹ 3.24L)", status: "Settled" },
    { time: "2 hours ago", actor: "Registrar Cell", action: "Approved B.Tech Semester 5 Exam Schedule", status: "Published" },
    { time: "5 hours ago", actor: "System Daemon", action: "Automatic biometric attendance sync completed", status: "Success" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Institutional ERP Operations Hub
            </h1>
            <span className="bg-red-100 text-red-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-red-200 uppercase tracking-wider">
              Central Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ABC Institute of Technology &bull; Session {selectedTerm} &bull; University Affiliation: VTU-2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/notices"
            className="text-xs font-semibold px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <BellIcon className="w-4 h-4" />
            Broadcast Notice
          </Link>
          <Link
            href="/admin/students"
            className="text-xs font-semibold px-3 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <UserIcon className="w-4 h-4" />
            Manage Students
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {adminStats.map((st) => {
          const Icon = st.icon;
          return (
            <Link
              key={st.title}
              href={st.href}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {st.title}
                </span>
                <div className={`p-2 rounded-lg ${st.bgColor} ${st.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className={`text-2xl sm:text-3xl font-extrabold mt-2 ${st.color}`}>
                {st.value}
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                {st.sub}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Quick Launchpad & Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Overview Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 tracking-wide">
              Departmental Strength &amp; Performance
            </h2>
            <Link href="/admin/academics" className="text-xs font-bold text-blue-600 hover:text-blue-800">
              View All Programs &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Academic Department</th>
                  <th className="px-4 py-3">Head of Department</th>
                  <th className="px-4 py-3 text-center">Students</th>
                  <th className="px-4 py-3 text-center">Faculty</th>
                  <th className="px-4 py-3 text-right">Pass Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {departmentMetrics.map((dept) => (
                  <tr key={dept.name} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {dept.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {dept.hod}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-900 font-bold font-mono">
                      {dept.students}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-700 font-mono">
                      {dept.faculty}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {dept.perf}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Live Audit Logs */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 tracking-wide flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-slate-500" />
              Live Audit Log
            </h2>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
              SYS ONLINE
            </span>
          </div>

          <div className="p-4 flex-1 space-y-3.5">
            {recentAuditEvents.map((ev, i) => (
              <div key={i} className="text-xs pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-800">{ev.actor}</span>
                  <span>{ev.time}</span>
                </div>
                <div className="text-slate-700 mt-1 font-medium leading-relaxed">
                  {ev.action}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">
                    {ev.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
