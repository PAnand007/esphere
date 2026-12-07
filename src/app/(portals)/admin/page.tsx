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
  const [selectedTerm] = useState("Academic Session 2026-27");
  const [dashboardData, setDashboardData] = useState<{
    totalStudents: string;
    totalFaculty: string;
    activeCourses: string;
    totalRevenue: string;
    efficiency: string;
    departments: Array<{
      name: string;
      students: number;
      faculty: number;
      hod: string;
      perf: string;
    }>;
    auditEvents: Array<{
      time: string;
      actor: string;
      action: string;
      status: string;
    }>;
  } | null>(null);
  const [systemStatus, setSystemStatus] = useState<{
    status: string;
    environment: string;
    databaseConnected: boolean;
    databaseLatencyMs: number;
    pool: { backend: string; poolSize: number; maxConnections: number };
    cache: {
      provider: string;
      entryCount: number;
      usedMemoryBytes?: number;
      maxMemoryBytes?: number;
      hits: number;
      misses: number;
      hitRatePercent: number;
    };
    emailProvider: string;
    brevoConfigured: boolean;
    requireEmailVerification: boolean;
  } | null>(null);
  const [securitySummary, setSecuritySummary] = useState<{
    rateLimitMaxRequests: number;
    rateLimitWindowSecs: number;
    blockedRequestsTotal: number;
    failedLoginsTotal: number;
  } | null>(null);
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const loadSystemTelemetry = () => {
    adminApi
      .getSystemStatus()
      .then((sys) => setSystemStatus(sys))
      .catch(() => {});
    adminApi
      .getSecuritySummary()
      .then((sec) => setSecuritySummary(sec))
      .catch(() => {});
  };

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((data) => {
        if (data) {
          const rev = data.totalFeeRevenue ?? 0;
          const formattedRev =
            rev >= 10_000_000
              ? `₹ ${(rev / 10_000_000).toFixed(2)} Cr`
              : rev >= 100_000
              ? `₹ ${(rev / 100_000).toFixed(2)} L`
              : `₹ ${rev.toLocaleString("en-IN")}`;
          setDashboardData({
            totalStudents: (data.totalStudents ?? 0).toLocaleString("en-IN"),
            totalFaculty: (data.totalFaculty ?? 0).toLocaleString("en-IN"),
            activeCourses: String(data.activeCourses ?? 0),
            totalRevenue: formattedRev,
            efficiency: `${data.collectionEfficiency ?? 0}%`,
            departments: Array.isArray(data.departments) ? data.departments : [],
            auditEvents: Array.isArray(data.auditEvents) ? data.auditEvents : [],
          });
        }
      })
      .catch(() => {
      });
    loadSystemTelemetry();
  }, []);

  const handleClearCache = async () => {
    setCacheNotice(null);
    try {
      const res = await adminApi.clearCache();
      setCacheNotice(res?.message || "Cache cleared.");
      loadSystemTelemetry();
    } catch {
      setCacheNotice("Failed to clear cache.");
    }
  };

  const adminStats = [
    {
      title: "Total Students",
      value: dashboardData ? dashboardData.totalStudents : "—",
      sub: "Enrolled across degree programs",
      color: "text-[#1B365D]",
      bgColor: "bg-blue-50",
      icon: UserIcon,
      href: "/admin/students",
    },
    {
      title: "Faculty & Staff",
      value: dashboardData ? dashboardData.totalFaculty : "—",
      sub: "Teaching & lab staff",
      color: "text-indigo-700",
      bgColor: "bg-indigo-50",
      icon: AcademicCapIcon,
      href: "/admin/faculty",
    },
    {
      title: "Active Courses",
      value: dashboardData ? dashboardData.activeCourses : "—",
      sub: "Undergraduate & postgraduate tracks",
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
      icon: DocumentCheckIcon,
      href: "/admin/academics",
    },
    {
      title: "Fee Collection (YTD)",
      value: dashboardData ? dashboardData.totalRevenue : "—",
      sub: dashboardData ? `${dashboardData.efficiency} collection efficiency` : "Loading...",
      color: "text-purple-700",
      bgColor: "bg-purple-50",
      icon: CreditCardIcon,
      href: "/admin/fees",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Administration Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            ABC Institute of Technology &bull; {selectedTerm}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/notices"
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] transition-colors flex items-center gap-1.5"
          >
            <BellIcon className="w-4 h-4" />
            Broadcast Notice
          </Link>
          <Link
            href="/admin/students"
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] transition-colors flex items-center gap-1.5"
          >
            <UserIcon className="w-4 h-4" />
            Manage Students
          </Link>
          <Link
            href="/admin/users"
            className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D] flex items-center gap-1.5"
          >
            <ShieldCheckIcon className="w-4 h-4" />
            User Accounts
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {adminStats.map((st) => {
          const Icon = st.icon;
          return (
            <Link
              key={st.title}
              href={st.href}
              className="bg-white p-5 rounded border border-[#D9D4CA] hover:border-slate-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {st.title}
                </span>
                <div className={`p-2 rounded ${st.bgColor} ${st.color}`}>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded border border-[#D9D4CA] overflow-hidden">
          <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#141B24] tracking-wide">
              Departmental Strength &amp; Performance
            </h2>
            <Link href="/admin/academics" className="text-xs font-bold text-[#1B365D] underline hover:no-underline">
              All Programs
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9F8F5]/50 text-slate-500 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Academic Department</th>
                  <th className="px-4 py-3">Head of Department</th>
                  <th className="px-4 py-3 text-center">Students</th>
                  <th className="px-4 py-3 text-center">Faculty</th>
                  <th className="px-4 py-3 text-right">Pass Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {!dashboardData || dashboardData.departments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      {dashboardData ? "No courses/departments created yet." : "Loading departmental metrics..."}
                    </td>
                  </tr>
                ) : (
                  dashboardData.departments.map((dept) => (
                    <tr key={dept.name} className="hover:bg-[#F9F8F5]/80 transition-colors">
                      <td className="px-4 py-3 font-bold text-[#141B24]">{dept.name}</td>
                      <td className="px-4 py-3 text-slate-600">{dept.hod}</td>
                      <td className="px-4 py-3 text-center text-[#141B24] font-bold font-mono">{dept.students}</td>
                      <td className="px-4 py-3 text-center text-slate-700 font-mono">{dept.faculty}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {dept.perf}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded border border-[#D9D4CA] flex flex-col">
          <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#141B24] tracking-wide flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-slate-500" />
              Live Audit Log
            </h2>
            <span className="text-[11px] font-mono text-slate-600">
              {dashboardData ? `${dashboardData.auditEvents.length} entries` : "Loading"}
            </span>
          </div>

          <div className="p-4 flex-1 space-y-3.5">
            {!dashboardData || dashboardData.auditEvents.length === 0 ? (
              <div className="text-xs text-slate-400 text-center py-6">
                {dashboardData ? "No recent audit events." : "Loading audit log..."}
              </div>
            ) : (
              dashboardData.auditEvents.map((ev, i) => (
                <div key={i} className="text-xs pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-800">{ev.actor}</span>
                    <span>{ev.time}</span>
                  </div>
                  <div className="text-slate-700 mt-1 font-medium leading-relaxed">{ev.action}</div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[10px] font-bold text-emerald-700 uppercase">{ev.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {systemStatus && (
        <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
          <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#141B24] tracking-wide">
                System, Cache, and Security Status
              </h2>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Live database pool, cache hits, Brevo mail mode, and rate limit totals.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {cacheNotice && (
                <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-sm">
                  {cacheNotice}
                </span>
              )}
              <button
                type="button"
                onClick={handleClearCache}
                className="text-xs font-semibold px-3 py-1.5 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] cursor-pointer"
              >
                Clear Cache
              </button>
            </div>
          </div>

          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="border border-[#E6E2DA] rounded-sm p-3 bg-[#FCFBF9]">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Database Pool</div>
              <div className="text-sm font-bold text-[#141B24] mt-1 uppercase">
                {systemStatus.pool.backend} ({systemStatus.databaseConnected ? "Connected" : "Offline"})
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Connections: {systemStatus.pool.poolSize}/{systemStatus.pool.maxConnections} &bull; Latency: {systemStatus.databaseLatencyMs} ms
              </div>
            </div>

            <div className="border border-[#E6E2DA] rounded-sm p-3 bg-[#FCFBF9]">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Response Cache</div>
              <div className="text-sm font-bold text-[#141B24] mt-1 uppercase">
                {systemStatus.cache.provider}
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Entries: {systemStatus.cache.entryCount} &bull; Hits: {systemStatus.cache.hits} ({systemStatus.cache.hitRatePercent}%)
                {typeof systemStatus.cache.usedMemoryBytes === "number" && (
                  <>
                    {" "}&bull; RAM: {(systemStatus.cache.usedMemoryBytes / 1024).toFixed(1)} KB
                  </>
                )}
              </div>
            </div>

            <div className="border border-[#E6E2DA] rounded-sm p-3 bg-[#FCFBF9]">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Email Service</div>
              <div className="text-sm font-bold text-[#141B24] mt-1 uppercase">
                {systemStatus.emailProvider}
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Verify on sign-in: {systemStatus.requireEmailVerification ? "Required" : "Optional"}
              </div>
            </div>

            <div className="border border-[#E6E2DA] rounded-sm p-3 bg-[#FCFBF9]">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Security Limits</div>
              <div className="text-sm font-bold text-[#141B24] mt-1">
                {securitySummary ? `${securitySummary.rateLimitMaxRequests} req / ${securitySummary.rateLimitWindowSecs}s` : "Active"}
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Blocked: {securitySummary?.blockedRequestsTotal ?? 0} &bull; Failed logins: {securitySummary?.failedLoginsTotal ?? 0}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
