"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { XMarkIcon, CheckIcon } from "@/components/Icons";
import { hodApi, LeaveRecord } from "@/lib/api";

interface HodApproval {
  id: number;
  faculty: string;
  course: string;
  type: string;
  status: "PENDING" | "APPROVED" | "REVISION";
}

export default function HodDashboardPage() {
  const [facultyApprovals, setFacultyApprovals] = useState<HodApproval[]>([]);
  const [leaveQueue, setLeaveQueue] = useState<LeaveRecord[]>([]);
  const [reviewingLeave, setReviewingLeave] = useState<LeaveRecord | null>(null);
  const [leaveComment, setLeaveComment] = useState("");
  const [reviewing, setReviewing] = useState<HodApproval | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [metrics, setMetrics] = useState<{
    hodName: string;
    department: string;
    employeeCode: string;
    totalStudents: string;
    totalFaculty: string;
    activeBatches: string;
    compliance: string;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      hodApi.getDashboard(),
      hodApi.getLeaves().catch(() => [] as LeaveRecord[]),
    ])
      .then(([data, leaves]) => {
        if (data) {
          setMetrics({
            hodName: data.hodName,
            department: data.department,
            employeeCode: data.employeeCode,
            totalStudents: String(data.totalStudents),
            totalFaculty: String(data.totalFaculty),
            activeBatches: `${data.activeBatches} Batches`,
            compliance: `${data.attendanceCompliance}%`,
          });
          setFacultyApprovals(Array.isArray(data.approvals) ? data.approvals : []);
        }
        setLeaveQueue(Array.isArray(leaves) ? leaves : []);
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : "Failed to load HOD dashboard.");
      })
      .finally(() => setLoaded(true));
  }, []);

  const updateLeaveDecision = async (
    leaveId: number,
    status: "APPROVED" | "REJECTED"
  ) => {
    setErrorMsg(null);
    try {
      const updated = await hodApi.updateLeave(leaveId, {
        status,
        reviewerComment: leaveComment.trim() || undefined,
      });
      setLeaveQueue((prev) =>
        prev.map((lv) => (lv.leaveId === leaveId ? updated : lv))
      );
      setReviewingLeave(null);
      setLeaveComment("");
      setBanner(`Leave request #${leaveId} marked ${status}.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update leave request."
      );
    }
  };

  const updateDecision = async (id: number, status: HodApproval["status"]) => {
    try {
      const updatedItem = await hodApi.updateApproval(id, status);
      setFacultyApprovals((prev) => prev.map((a) => (a.id === id ? updatedItem : a)));
      setReviewing(null);
      setBanner(`${updatedItem.type} marked as ${status}.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update approval.");
    }
  };

  const hodStats = [
    { label: "Department Students", val: metrics ? metrics.totalStudents : "—", sub: "Enrolled students", color: "text-[#1B365D]" },
    { label: "Department Faculty", val: metrics ? metrics.totalFaculty : "—", sub: "Department instructors & faculty", color: "text-indigo-700" },
    { label: "Active Sections", val: metrics ? metrics.activeBatches : "—", sub: "Active academic batches", color: "text-emerald-700" },
    { label: "Attendance Compliance", val: metrics ? metrics.compliance : "—", sub: "Above 75% mandatory norm", color: "text-purple-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            {metrics ? `Department Head Desk — ${metrics.hodName}` : "Department Head Desk"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {metrics ? `${metrics.department} • Employee ID: ${metrics.employeeCode}` : "Loading department record..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947]"
          >
            Review Attendance
          </Link>
          <Link
            href="/hod/profile"
            className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-[#F9F8F5] text-[#1B365D] rounded-sm hover:border-[#1B365D]"
          >
            Profile &amp; Leaves
          </Link>
        </div>
      </div>

      {banner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {hodStats.map((st) => (
          <div key={st.label} className="bg-white p-5 rounded border border-[#D9D4CA]">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{st.label}</span>
            <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${st.color}`}>{st.val}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">{st.sub}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#141B24]">
            Pending Faculty Academic Submissions
          </h2>
          <span className="text-xs text-slate-500">Department Queue</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Subject / Course</th>
                <th className="px-4 py-3">Submission Type</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {facultyApprovals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    {loaded ? "No faculty submissions awaiting review." : "Loading approvals..."}
                  </td>
                </tr>
              ) : (
                facultyApprovals.map((appr) => (
                  <tr key={appr.id} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="px-4 py-3 font-bold text-[#141B24]">{appr.faculty}</td>
                    <td className="px-4 py-3 text-slate-700">{appr.course}</td>
                    <td className="px-4 py-3 text-slate-600">{appr.type}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          appr.status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : appr.status === "REVISION"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {appr.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setReviewing(appr)}
                        className="text-xs font-bold text-[#1B365D] hover:text-blue-800 cursor-pointer"
                      >
                        Review &amp; Approve
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {reviewing && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">Review Faculty Submission</h2>
              <button
                type="button"
                onClick={() => setReviewing(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div><span className="text-slate-500">Faculty:</span> <strong>{reviewing.faculty}</strong></div>
              <div><span className="text-slate-500">Course:</span> <strong>{reviewing.course}</strong></div>
              <div><span className="text-slate-500">Submission:</span> <strong>{reviewing.type}</strong></div>
              <div><span className="text-slate-500">Current Status:</span> <strong>{reviewing.status}</strong></div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#D9D4CA]">
                <button
                  type="button"
                  onClick={() => updateDecision(reviewing.id, "REVISION")}
                  className="px-3.5 py-2 text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded hover:bg-rose-100 cursor-pointer"
                >
                  Return for Revision
                </button>
                <button
                  type="button"
                  onClick={() => updateDecision(reviewing.id, "APPROVED")}
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
                >
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-sm border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#141B24]">
            Department Leave Queue
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {leaveQueue.filter((l) => l.status === "PENDING").length} pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {leaveQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    {loaded ? "No leave requests submitted." : "Loading leave queue..."}
                  </td>
                </tr>
              ) : (
                leaveQueue.map((lv) => (
                  <tr key={lv.leaveId} className="hover:bg-[#F9F8F5]/80">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#141B24]">{lv.applicantName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {lv.applicantRole} • {lv.department}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{lv.leaveType}</td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {lv.fromDate} to {lv.toDate}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{lv.reason}</div>
                      {lv.reviewerComment && (
                        <div className="text-[11px] text-[#1B365D] mt-0.5">
                          Note: {lv.reviewerComment}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider ${
                          lv.status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : lv.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {lv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewingLeave(lv);
                          setLeaveComment(lv.reviewerComment || "");
                        }}
                        className="text-xs font-bold text-[#1B365D] hover:underline cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {reviewingLeave && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">
                Review Leave Request #{reviewingLeave.leaveId}
              </h2>
              <button
                type="button"
                onClick={() => setReviewingLeave(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <span className="text-slate-500">Applicant:</span>{" "}
                <strong>{reviewingLeave.applicantName}</strong> ({reviewingLeave.applicantRole})
              </div>
              <div>
                <span className="text-slate-500">Period:</span>{" "}
                <strong className="font-mono">
                  {reviewingLeave.fromDate} to {reviewingLeave.toDate}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Reason:</span>{" "}
                <strong>{reviewingLeave.reason}</strong>
              </div>
              <div>
                <label
                  htmlFor="leave-review-comment"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  Reviewer Comment
                </label>
                <textarea
                  id="leave-review-comment"
                  rows={2}
                  value={leaveComment}
                  onChange={(e) => setLeaveComment(e.target.value)}
                  placeholder="Optional note for applicant"
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 text-[#141B24]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#D9D4CA]">
                <button
                  type="button"
                  onClick={() => updateLeaveDecision(reviewingLeave.leaveId, "REJECTED")}
                  className="px-3.5 py-2 text-xs font-bold bg-red-50 text-red-800 border border-red-200 rounded-sm hover:bg-red-100 cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => updateLeaveDecision(reviewingLeave.leaveId, "APPROVED")}
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] cursor-pointer"
                >
                  Approve Leave
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
