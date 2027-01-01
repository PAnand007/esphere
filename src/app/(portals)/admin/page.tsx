"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  UserIcon,
  BellIcon,
  ShieldCheckIcon,
  ClockIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";
import { StatusBanner } from "@/components/ui/StatusBanner";

export default function AdminDashboardPage() {
  const selectedTerm = "Academic Session 2026–27";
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
            departments: Array.isArray(data.departments)
              ? data.departments
              : [],
            auditEvents: Array.isArray(data.auditEvents)
              ? data.auditEvents
              : [],
          });
        }
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load administration desk."
        );
      });
    loadSystemTelemetry();
  }, []);

  const handleClearCache = async () => {
    setCacheNotice(null);
    setErrorMsg(null);
    try {
      const res = await adminApi.clearCache();
      setCacheNotice(res?.message || "Cache cleared.");
      loadSystemTelemetry();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not clear response cache."
      );
    }
  };

  const adminStats = [
    {
      title: "Students",
      value: dashboardData ? dashboardData.totalStudents : "—",
      sub: "Enrolled across programs",
      tone: "text-ink",
      href: "/admin/students",
    },
    {
      title: "Faculty",
      value: dashboardData ? dashboardData.totalFaculty : "—",
      sub: "Teaching staff",
      tone: "text-accent",
      href: "/admin/faculty",
    },
    {
      title: "Courses",
      value: dashboardData ? dashboardData.activeCourses : "—",
      sub: "Degree programs",
      tone: "text-ink",
      href: "/admin/academics",
    },
    {
      title: "Fee Collection",
      value: dashboardData ? dashboardData.totalRevenue : "—",
      sub: dashboardData
        ? `${dashboardData.efficiency} collected`
        : "Loading totals...",
      tone: "text-ok",
      href: "/admin/fees",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Administration Desk
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            ABC Institute of Technology &bull; {selectedTerm}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/notices"
            className="erp-btn-primary text-xs font-semibold px-3 py-2 flex items-center gap-1.5"
          >
            <BellIcon className="w-4 h-4" />
            Publish Notice
          </Link>
          <Link
            href="/admin/students"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 flex items-center gap-1.5"
          >
            <UserIcon className="w-4 h-4" />
            Student Records
          </Link>
          <Link
            href="/admin/users"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 flex items-center gap-1.5 text-accent"
          >
            <ShieldCheckIcon className="w-4 h-4" />
            User Accounts
          </Link>
        </div>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        {adminStats.map((st) => (
          <Link
            key={st.title}
            href={st.href}
            className="p-5 hover:bg-surface-muted flex flex-col justify-between"
          >
            <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
              {st.title}
            </span>
            <div className={`text-2xl font-bold font-mono mt-1.5 ${st.tone}`}>
              {st.value}
            </div>
            <span className="text-xs text-ink-muted mt-1.5 block">
              {st.sub}
            </span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 erp-ledger">
          <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink tracking-wide">
              Department Summary
            </h2>
            <Link
              href="/admin/academics"
              className="text-xs font-bold text-accent underline hover:no-underline"
            >
              All Programs
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="erp-table-head">
                <tr>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Head of Department</th>
                  <th className="px-4 py-3 text-center">Students</th>
                  <th className="px-4 py-3 text-center">Faculty</th>
                  <th className="px-4 py-3 text-right">Pass Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {!dashboardData || dashboardData.departments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted">
                      {dashboardData
                        ? "No departments configured."
                        : "Loading department metrics..."}
                    </td>
                  </tr>
                ) : (
                  dashboardData.departments.map((dept) => (
                    <tr key={dept.name} className="hover:bg-surface-muted">
                      <td className="px-4 py-3 font-bold text-ink">
                        {dept.name}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{dept.hod}</td>
                      <td className="px-4 py-3 text-center text-ink font-bold font-mono">
                        {dept.students}
                      </td>
                      <td className="px-4 py-3 text-center text-ink-muted font-mono">
                        {dept.faculty}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-ok">
                        {dept.perf}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="erp-ledger flex flex-col">
          <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink tracking-wide flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-ink-muted" />
              Audit Log
            </h2>
            <span className="text-[11px] font-mono text-ink-muted">
              {dashboardData
                ? `${dashboardData.auditEvents.length} entries`
                : "Loading"}
            </span>
          </div>

          <div className="divide-y divide-line-subtle flex-1">
            {!dashboardData || dashboardData.auditEvents.length === 0 ? (
              <div className="text-xs text-ink-muted text-center py-8 px-4">
                {dashboardData
                  ? "No audit entries recorded."
                  : "Loading audit log..."}
              </div>
            ) : (
              dashboardData.auditEvents.map((ev, i) => (
                <div key={i} className="p-3.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-ink-muted">
                    <span className="font-semibold text-ink">{ev.actor}</span>
                    <span className="font-mono">{ev.time}</span>
                  </div>
                  <div className="text-ink-muted mt-1">{ev.action}</div>
                  <div className="text-[10px] font-mono font-bold text-ok uppercase mt-1">
                    {ev.status}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {systemStatus && (
        <div className="erp-ledger">
          <div className="p-4 bg-surface-muted border-b border-line flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-ink tracking-wide">
                System, Cache, and Security Status
              </h2>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Database pool, Moka response cache, mail mode, and rate limits
              </p>
            </div>
            <div className="flex items-center gap-2">
              {cacheNotice && (
                <span className="text-xs erp-stamp-ok px-2.5 py-1 rounded-sm font-semibold">
                  {cacheNotice}
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleClearCache()}
                className="erp-btn-primary text-xs font-semibold px-3 py-1.5"
              >
                Clear Cache
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line-subtle text-xs">
            <div className="p-4">
              <div className="text-[11px] font-semibold text-ink-muted uppercase">
                Database Pool
              </div>
              <div className="text-sm font-bold text-ink mt-1 uppercase font-mono">
                {systemStatus.pool.backend} (
                {systemStatus.databaseConnected ? "Connected" : "Offline"})
              </div>
              <div className="text-[11px] text-ink-muted mt-1 font-mono">
                {systemStatus.pool.poolSize}/{systemStatus.pool.maxConnections}{" "}
                conns &bull; {systemStatus.databaseLatencyMs} ms
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-semibold text-ink-muted uppercase">
                Response Cache
              </div>
              <div className="text-sm font-bold text-ink mt-1 uppercase font-mono">
                {systemStatus.cache.provider}
              </div>
              <div className="text-[11px] text-ink-muted mt-1 font-mono">
                {systemStatus.cache.entryCount} items &bull;{" "}
                {systemStatus.cache.hits} hits (
                {systemStatus.cache.hitRatePercent}%)
                {typeof systemStatus.cache.usedMemoryBytes === "number" && (
                  <>
                    {" "}
                    &bull;{" "}
                    {(systemStatus.cache.usedMemoryBytes / 1024).toFixed(1)} KB
                  </>
                )}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-semibold text-ink-muted uppercase">
                Email Service
              </div>
              <div className="text-sm font-bold text-ink mt-1 uppercase font-mono">
                {systemStatus.emailProvider}
              </div>
              <div className="text-[11px] text-ink-muted mt-1">
                Verify on sign-in:{" "}
                {systemStatus.requireEmailVerification
                  ? "Required"
                  : "Optional"}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-semibold text-ink-muted uppercase">
                Rate &amp; Login Limits
              </div>
              <div className="text-sm font-bold text-ink mt-1 font-mono">
                {securitySummary
                  ? `${securitySummary.rateLimitMaxRequests} req / ${securitySummary.rateLimitWindowSecs}s`
                  : "Active"}
              </div>
              <div className="text-[11px] text-ink-muted mt-1 font-mono">
                Blocked: {securitySummary?.blockedRequestsTotal ?? 0} &bull;
                Failed logins: {securitySummary?.failedLoginsTotal ?? 0}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
