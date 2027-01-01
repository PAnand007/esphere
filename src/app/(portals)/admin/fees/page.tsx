"use client";

import React, { useState, useEffect } from "react";
import { PlusIcon, ArrowDownTrayIcon } from "@/components/Icons";
import { adminApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface FeeDemandRecord {
  id: number;
  rollNo: string;
  name: string;
  branch: string;
  totalFees: number;
  paidFees: number;
  dueFees: number;
  lastDate: string;
  status: "PAID" | "PARTIAL" | "OVERDUE";
}

export default function AdminFeesPage() {
  const [feeRecords, setFeeRecords] = useState<FeeDemandRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadFees() {
      try {
        const data = await adminApi.getFees();
        if (Array.isArray(data)) {
          setFeeRecords(
            data.map((f: any) => ({
              id: f.feeId,
              rollNo: f.student?.rollNo || "N/A",
              name: f.student?.user?.name || f.student?.rollNo || "Student",
              branch:
                f.student?.course?.branch ||
                f.student?.course?.courseName ||
                "Unassigned",
              totalFees: f.totalFees || 0,
              paidFees: f.paidFees || 0,
              dueFees: f.dueFees || 0,
              lastDate: f.lastDate || "-",
              status:
                f.dueFees === 0
                  ? "PAID"
                  : f.paidFees > 0
                  ? "PARTIAL"
                  : "OVERDUE",
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load fee accounts."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadFees();
  }, []);

  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    branch: "Computer Science",
    totalFees: 125000,
    lastDate: "2026-12-15",
  });

  const handleMarkPaid = async (id: number) => {
    setErrorMsg(null);
    setBanner(null);
    try {
      await adminApi.clearFee(id);
      setFeeRecords((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                paidFees: r.totalFees,
                dueFees: 0,
                status: "PAID" as const,
              }
            : r
        )
      );
      setBanner("Marked fee account as PAID.");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not settle fee account."
      );
    }
  };

  const handleCreateFeeDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.rollNo.trim() || !formData.name.trim()) return;
    setErrorMsg(null);
    setBanner(null);

    try {
      const created = await adminApi.createFeeStructure({
        rollNo: formData.rollNo.toUpperCase(),
        totalAmount: Number(formData.totalFees),
        lastDate: formData.lastDate,
        academicYear: "2026-27",
      });
      const newRecord: FeeDemandRecord = {
        id: created.feeId,
        rollNo: created.student?.rollNo || formData.rollNo.toUpperCase(),
        name: created.student?.user?.name || formData.name,
        branch: created.student?.course?.branch || formData.branch,
        totalFees: created.totalFees ?? Number(formData.totalFees),
        paidFees: created.paidFees ?? 0,
        dueFees: created.dueFees ?? Number(formData.totalFees),
        lastDate: created.lastDate || formData.lastDate,
        status: (created.dueFees ?? 1) === 0 ? "PAID" : "OVERDUE",
      };
      setFeeRecords((prev) => [newRecord, ...prev]);
      setIsModalOpen(false);
      setBanner(
        `Created fee demand of ₹ ${formData.totalFees.toLocaleString(
          "en-IN"
        )} for ${newRecord.rollNo}.`
      );
      setFormData({
        rollNo: "",
        name: "",
        branch: "Computer Science",
        totalFees: 125000,
        lastDate: "2026-12-15",
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create fee demand."
      );
    }
  };

  const totalDemand = feeRecords.reduce((acc, curr) => acc + curr.totalFees, 0);
  const totalCollected = feeRecords.reduce(
    (acc, curr) => acc + curr.paidFees,
    0
  );
  const totalPending = feeRecords.reduce((acc, curr) => acc + curr.dueFees, 0);

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Fee Accounts &amp; Demands
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Academic Year 2026–27 student fee schedules and settlements
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void adminApi
                .exportFeesCsv()
                .catch((err: unknown) =>
                  setErrorMsg(
                    err instanceof Error
                      ? err.message
                      : "Could not export fees CSV."
                  )
                )
            }
            className="erp-btn-secondary text-xs font-semibold px-3.5 py-2 flex items-center gap-1.5"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="erp-btn-primary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
          >
            <PlusIcon className="w-4 h-4" />
            Add Fee Demand
          </button>
        </div>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-3 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Total Billed Demand
          </span>
          <div className="text-xl font-bold font-mono text-ink mt-1">
            {loaded ? `₹ ${totalDemand.toLocaleString("en-IN")}` : "—"}
          </div>
        </div>

        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Collected
          </span>
          <div className="text-xl font-bold font-mono text-ok mt-1">
            {loaded ? `₹ ${totalCollected.toLocaleString("en-IN")}` : "—"}
            {loaded && (
              <span className="text-xs font-normal text-ink-muted ml-2">
                ({Math.round((totalCollected / (totalDemand || 1)) * 100)}%)
              </span>
            )}
          </div>
        </div>

        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Outstanding Dues
          </span>
          <div className="text-xl font-bold font-mono text-err mt-1">
            {loaded ? `₹ ${totalPending.toLocaleString("en-IN")}` : "—"}
          </div>
        </div>
      </div>

      <div className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink tracking-wide">
            Student Fee Ledger
          </h2>
          <span className="text-xs font-mono text-ink-muted">
            {feeRecords.length} accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Total Fee</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3 text-center">Due Date</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {feeRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No student fee accounts created yet."
                      : "Loading fee accounts..."}
                  </td>
                </tr>
              ) : (
                feeRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-accent">
                      {r.rollNo}
                    </td>
                    <td className="px-4 py-3 font-bold text-ink">{r.name}</td>
                    <td className="px-4 py-3 text-ink-muted">{r.branch}</td>
                    <td className="px-4 py-3 text-right font-mono text-ink">
                      ₹ {r.totalFees.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-ok font-bold">
                      ₹ {r.paidFees.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-err font-bold">
                      ₹ {r.dueFees.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-ink-muted">
                      {r.lastDate}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          r.status === "PAID"
                            ? "erp-stamp-ok"
                            : r.status === "PARTIAL"
                            ? "erp-stamp-warn"
                            : "erp-stamp-err"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status !== "PAID" ? (
                        <button
                          type="button"
                          onClick={() => void handleMarkPaid(r.id)}
                          className="text-xs font-bold text-accent underline hover:no-underline cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-ink-muted">
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Student Fee Demand"
      >
        <form
          onSubmit={handleCreateFeeDemand}
          className="p-5 space-y-4 text-xs"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fee-roll"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Student Roll No
              </label>
              <input
                id="fee-roll"
                type="text"
                required
                placeholder="21CS1045"
                value={formData.rollNo}
                onChange={(e) =>
                  setFormData({ ...formData, rollNo: e.target.value })
                }
                className="erp-input text-xs font-mono font-bold uppercase"
              />
            </div>
            <div>
              <label
                htmlFor="fee-name"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Student Name
              </label>
              <input
                id="fee-name"
                type="text"
                required
                placeholder="Tarun Verma"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="fee-branch"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Department
            </label>
            <select
              id="fee-branch"
              value={formData.branch}
              onChange={(e) =>
                setFormData({ ...formData, branch: e.target.value })
              }
              className="erp-input text-xs"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Electronics & Comm">Electronics &amp; Comm</option>
              <option value="Information Technology">
                Information Technology
              </option>
              <option value="Mechanical Engineering">
                Mechanical Engineering
              </option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fee-amt"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Total Fee (₹)
              </label>
              <input
                id="fee-amt"
                type="number"
                required
                min={1000}
                step={1000}
                value={formData.totalFees}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    totalFees: Number(e.target.value),
                  })
                }
                className="erp-input text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label
                htmlFor="fee-date"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Due Date
              </label>
              <input
                id="fee-date"
                type="date"
                required
                value={formData.lastDate}
                onChange={(e) =>
                  setFormData({ ...formData, lastDate: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
          </div>

          <div className="p-3 erp-panel-muted space-y-1">
            <span className="font-bold text-ink block text-[11px] uppercase">
              Installment Split
            </span>
            <div className="flex justify-between text-ink-muted">
              <span>Installment 1 (40%):</span>
              <span className="font-mono font-bold text-ink">
                ₹ {Math.round(formData.totalFees * 0.4).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Installment 2 (30%):</span>
              <span className="font-mono font-bold text-ink">
                ₹ {Math.round(formData.totalFees * 0.3).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Installment 3 (30%):</span>
              <span className="font-mono font-bold text-ink">
                ₹ {Math.round(formData.totalFees * 0.3).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-line flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary px-4 py-2 font-bold">
              Save Fee Demand
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
