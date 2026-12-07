"use client";

import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  CheckIcon,
  XMarkIcon,
  ArrowDownTrayIcon,
} from "@/components/Icons";
import { adminApi } from "@/lib/api";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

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
              branch: f.student?.course?.branch || f.student?.course?.courseName || "Unassigned",
              totalFees: f.totalFees || 0,
              paidFees: f.paidFees || 0,
              dueFees: f.dueFees || 0,
              lastDate: f.lastDate || "-",
              status: f.dueFees === 0 ? "PAID" : f.paidFees > 0 ? "PARTIAL" : "OVERDUE",
            }))
          );
        }
      } catch (err: unknown) {
        showNotification(err instanceof Error ? err.message : "Failed to load fee structures.");
      }
    }
    loadFees();
  }, []);

  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    branch: "Computer Science",
    totalFees: 125000,
    lastDate: "2026-12-15",
  });

  const handleMarkPaid = async (id: number) => {
    try {
      await adminApi.clearFee(id);
      setFeeRecords((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, paidFees: r.totalFees, dueFees: 0, status: "PAID" as const } : r
        )
      );
      showNotification("Marked fee account as PAID.");
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to clear fee account.");
    }
  };

  const handleCreateFeeDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.rollNo.trim() || !formData.name.trim()) return;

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
      showNotification(`Fee demand of ₹ ${formData.totalFees.toLocaleString("en-IN")} generated for ${newRecord.rollNo}.`);
      setFormData({ rollNo: "", name: "", branch: "Computer Science", totalFees: 125000, lastDate: "2026-12-15" });
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Failed to create fee demand.");
    }
  };

  const totalDemand = feeRecords.reduce((acc, curr) => acc + curr.totalFees, 0);
  const totalCollected = feeRecords.reduce((acc, curr) => acc + curr.paidFees, 0);
  const totalPending = feeRecords.reduce((acc, curr) => acc + curr.dueFees, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Institutional Fee Management &amp; Accounts Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Academic Year 2026–27 Tuition Demands &amp; Installments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void adminApi
                .exportFeesCsv()
                .catch((err: unknown) =>
                  showNotification(
                    err instanceof Error ? err.message : "Could not export fees CSV."
                  )
                )
            }
            className="text-xs font-semibold px-3.5 py-2.5 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="text-xs font-bold px-4 py-2.5 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Generate Fee Demand
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Billed Demand</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#141B24] mt-1.5">
            ₹ {totalDemand.toLocaleString("en-IN")}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Active semester fee structures</span>
        </div>

        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Realized Collection</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1.5">
            ₹ {totalCollected.toLocaleString("en-IN")}
          </div>
          <span className="text-xs text-emerald-600 mt-1 block font-medium">
            {Math.round((totalCollected / (totalDemand || 1)) * 100)}% Realization Rate
          </span>
        </div>

        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Outstanding Receivables</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1.5">
            ₹ {totalPending.toLocaleString("en-IN")}
          </div>
          <span className="text-xs text-rose-600 mt-1 block font-medium">
            Pending clearance across branches
          </span>
        </div>
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#141B24] tracking-wide">
            Student Fee Account Ledgers
          </h2>
          <span className="text-xs text-slate-500">
            {feeRecords.length} Student Accounts Enrolled
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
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
            <tbody className="divide-y divide-slate-100 font-medium">
              {feeRecords.map((r) => (
                <tr key={r.id} className="hover:bg-[#F9F8F5]/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">
                    {r.rollNo}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#141B24]">
                    {r.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {r.branch}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-800">
                    ₹ {r.totalFees.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-700 font-bold">
                    ₹ {r.paidFees.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-rose-700 font-bold">
                    ₹ {r.dueFees.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600">
                    {r.lastDate}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        r.status === "PAID"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.status === "PARTIAL"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {r.status !== "PAID" ? (
                      <button
                        type="button"
                        onClick={() => handleMarkPaid(r.id)}
                        className="text-xs font-bold text-[#1B365D] hover:text-blue-800 cursor-pointer"
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-base font-bold text-[#141B24]">Generate Student Fee Demand</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFeeDemand} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Student Roll No</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 21CS1045"
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    className="w-full text-xs font-mono font-bold uppercase bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Student Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tarun Verma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Department</label>
                <select
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electronics & Comm">Electronics &amp; Comm</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Total Fee (₹)</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={formData.totalFees}
                    onChange={(e) => setFormData({ ...formData, totalFees: Number(e.target.value) })}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Last Date</label>
                  <input
                    type="date"
                    required
                    value={formData.lastDate}
                    onChange={(e) => setFormData({ ...formData, lastDate: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded px-3 py-2 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              <div className="p-3 bg-[#F9F8F5] border border-[#D9D4CA] rounded text-xs space-y-1">
                <span className="font-bold text-slate-700 block text-[11px] uppercase">
                  Installment Schedule Breakdown (Auto-Calculated)
                </span>
                <div className="flex justify-between text-slate-600">
                  <span>Inst 1 (40% - Admission):</span>
                  <span className="font-mono font-bold">₹ {Math.round(formData.totalFees * 0.4).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Inst 2 (30% - Mid-Term):</span>
                  <span className="font-mono font-bold">₹ {Math.round(formData.totalFees * 0.3).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Inst 3 (30% - Final):</span>
                  <span className="font-mono font-bold">₹ {Math.round(formData.totalFees * 0.3).toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#D9D4CA] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
                >
                  Confirm &amp; Issue Demand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

