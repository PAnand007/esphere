"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { hodApi, LeaveRecord } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [reviewingLeave, setReviewingLeave] = useState<LeaveRecord | null>(
    null
  );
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
          setFacultyApprovals(
            Array.isArray(data.approvals) ? data.approvals : []
          );
        }
        setLeaveQueue(Array.isArray(leaves) ? leaves : []);
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load department desk."
        );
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
        err instanceof Error ? err.message : "Could not update leave request."
      );
    }
  };

  const updateDecision = async (id: number, status: HodApproval["status"]) => {
    setErrorMsg(null);
    try {
      const updatedItem = await hodApi.updateApproval(id, status);
      setFacultyApprovals((prev) =>
        prev.map((a) => (a.id === id ? updatedItem : a))
      );
      setReviewing(null);
      setBanner(`${updatedItem.type} marked as ${status}.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not update approval."
      );
    }
  };

  const hodStats = [
    {
      label: "Students",
      val: metrics ? metrics.totalStudents : "—",
      sub: "Enrolled in department",
      tone: "text-ink",
    },
    {
      label: "Faculty",
      val: metrics ? metrics.totalFaculty : "—",
      sub: "Teaching staff",
      tone: "text-accent",
    },
    {
      label: "Active Batches",
      val: metrics ? metrics.activeBatches : "—",
      sub: "Academic sections",
      tone: "text-ink",
    },
    {
      label: "Attendance Compliance",
      val: metrics ? metrics.compliance : "—",
      sub: "Meeting 75% norm",
      tone: "text-ok",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            {metrics ? `Department Desk — ${metrics.hodName}` : "Department Desk"}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {metrics
              ? `${metrics.department} • Employee ID: ${metrics.employeeCode}`
              : "Loading department record..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/faculty/attendance"
            className="erp-btn-primary text-xs font-semibold px-3 py-2"
          >
            Review Attendance
          </Link>
          <Link
            href="/hod/profile"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 text-accent"
          >
            Profile &amp; Leaves
          </Link>
        </div>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        {hodStats.map((st) => (
          <div key={st.label} className="p-5">
            <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
              {st.label}
            </span>
            <div className={`text-2xl font-bold font-mono mt-1.5 ${st.tone}`}>
              {st.val}
            </div>
            <span className="text-xs text-ink-muted mt-1.5 block">
              {st.sub}
            </span>
          </div>
        ))}
      </div>

      <div className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">
            Faculty Academic Submissions
          </h2>
          <span className="text-xs font-mono text-ink-muted">
            {facultyApprovals.filter((a) => a.status === "PENDING").length}{" "}
            pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Subject / Course</th>
                <th className="px-4 py-3">Submission Type</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {facultyApprovals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No faculty submissions awaiting review."
                      : "Loading submissions..."}
                  </td>
                </tr>
              ) : (
                facultyApprovals.map((appr) => (
                  <tr key={appr.id} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-bold text-ink">
                      {appr.faculty}
                    </td>
                    <td className="px-4 py-3 text-ink">{appr.course}</td>
                    <td className="px-4 py-3 text-ink-muted">{appr.type}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          appr.status === "PENDING"
                            ? "erp-stamp-warn"
                            : appr.status === "REVISION"
                            ? "erp-stamp-err"
                            : "erp-stamp-ok"
                        }`}
                      >
                        {appr.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setReviewing(appr)}
                        className="text-xs font-bold text-accent underline hover:no-underline cursor-pointer"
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

      <div className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Department Leave Queue</h2>
          <span className="text-xs font-mono text-ink-muted">
            {leaveQueue.filter((l) => l.status === "PENDING").length} pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {leaveQueue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No leave requests submitted."
                      : "Loading leave queue..."}
                  </td>
                </tr>
              ) : (
                leaveQueue.map((lv) => (
                  <tr key={lv.leaveId} className="hover:bg-surface-muted">
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">
                        {lv.applicantName}
                      </div>
                      <div className="text-[11px] text-ink-muted font-mono">
                        {lv.applicantRole} • {lv.department}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink">{lv.leaveType}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">
                      {lv.fromDate} to {lv.toDate}
                    </td>
                    <td className="px-4 py-3 text-ink">
                      <div>{lv.reason}</div>
                      {lv.reviewerComment && (
                        <div className="text-[11px] text-accent mt-0.5">
                          Note: {lv.reviewerComment}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          lv.status === "PENDING"
                            ? "erp-stamp-warn"
                            : lv.status === "REJECTED"
                            ? "erp-stamp-err"
                            : "erp-stamp-ok"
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
                        className="text-xs font-bold text-accent underline hover:no-underline cursor-pointer"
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

      <Modal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Review Submission"
      >
        {reviewing && (
          <div className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-ink-muted">Faculty:</span>{" "}
              <strong className="text-ink">{reviewing.faculty}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Course:</span>{" "}
              <strong className="text-ink">{reviewing.course}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Submission:</span>{" "}
              <strong className="text-ink">{reviewing.type}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Current Status:</span>{" "}
              <strong className="font-mono text-ink">{reviewing.status}</strong>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => void updateDecision(reviewing.id, "REVISION")}
                className="erp-btn-secondary px-3.5 py-2 text-xs font-bold text-err"
              >
                Return for Revision
              </button>
              <button
                type="button"
                onClick={() => void updateDecision(reviewing.id, "APPROVED")}
                className="erp-btn-primary px-4 py-2 text-xs font-bold"
              >
                Approve
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(reviewingLeave)}
        onClose={() => setReviewingLeave(null)}
        title={
          reviewingLeave
            ? `Review Leave Request #${reviewingLeave.leaveId}`
            : "Review Leave Request"
        }
      >
        {reviewingLeave && (
          <div className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-ink-muted">Applicant:</span>{" "}
              <strong className="text-ink">
                {reviewingLeave.applicantName}
              </strong>{" "}
              ({reviewingLeave.applicantRole})
            </div>
            <div>
              <span className="text-ink-muted">Period:</span>{" "}
              <strong className="font-mono text-ink">
                {reviewingLeave.fromDate} to {reviewingLeave.toDate}
              </strong>
            </div>
            <div>
              <span className="text-ink-muted">Reason:</span>{" "}
              <strong className="text-ink">{reviewingLeave.reason}</strong>
            </div>
            <div>
              <label
                htmlFor="leave-review-comment"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Reviewer Note
              </label>
              <textarea
                id="leave-review-comment"
                rows={2}
                value={leaveComment}
                onChange={(e) => setLeaveComment(e.target.value)}
                placeholder="Optional note for applicant"
                className="erp-input text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() =>
                  void updateLeaveDecision(reviewingLeave.leaveId, "REJECTED")
                }
                className="erp-btn-secondary px-3.5 py-2 text-xs font-bold text-err"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() =>
                  void updateLeaveDecision(reviewingLeave.leaveId, "APPROVED")
                }
                className="erp-btn-primary px-4 py-2 text-xs font-bold"
              >
                Approve Leave
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
