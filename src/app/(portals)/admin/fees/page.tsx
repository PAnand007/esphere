"use client";

import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  CheckIcon,
  XMarkIcon,
} from "@/components/Icons";
import { adminApi, readLocal, writeLocal } from "@/lib/api";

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

const INITIAL_FEE_RECORDS: FeeDemandRecord[] = [
  {
    id: 1,
    rollNo: "21CS1001",
    name: "Aarav Patel",
    branch: "Computer Science",
    totalFees: 125000,
    paidFees: 125000,
    dueFees: 0,
    lastDate: "30 Nov 2026",
    status: "PAID",
  },
  {
    id: 2,
    rollNo: "21CS1002",
    name: "Ananya Iyer",
    branch: "Computer Science",
    totalFees: 125000,
    paidFees: 75000,
    dueFees: 50000,
    lastDate: "15 Nov 2026",
    status: "PARTIAL",
  },
  {
    id: 3,
    rollNo: "21EC1015",
    name: "Rohan Gupta",
    branch: "Electronics & Comm",
    totalFees: 110000,
    paidFees: 0,
    dueFees: 110000,
    lastDate: "25 Oct 2026",
    status: "OVERDUE",
  },
  {
    id: 4,
    rollNo: "21IT1024",
    name: "Sneha Reddy",
    branch: "Information Technology",
    totalFees: 125000,
    paidFees: 125000,
    dueFees: 0,
    lastDate: "30 Nov 2026",
    status: "PAID",
  },
  {
    id: 5,
    rollNo: "21ME1032",
    name: "Vikram Malhotra",
    branch: "Mechanical Engineering",
    totalFees: 95000,
    paidFees: 50000,
    dueFees: 45000,
    lastDate: "15 Nov 2026",
    status: "PARTIAL",
  },
];

export default function AdminFeesPage() {
  const [feeRecords, setFeeRecords] = useState<FeeDemandRecord[]>(INITIAL_FEE_RECORDS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const saved = readLocal<FeeDemandRecord[] | null>("edusphere_admin_fees", null);
    if (saved) Promise.resolve().then(() => setFeeRecords(saved));
  }, []);

  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    branch: "Computer Science",
    totalFees: 125000,
    lastDate: "2026-12-15",
  });

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleMarkPaid = (id: number) => {
    setFeeRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === id ? { ...r, paidFees: r.totalFees, dueFees: 0, status: "PAID" as const } : r
      );
      writeLocal("edusphere_admin_fees", updated);
      return updated;
    });
    showNotification("Marked fee account as PAID.");
  };

  const handleCreateFeeDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.rollNo.trim() || !formData.name.trim()) return;

    try {
      await adminApi.createFeeStructure({
        studentId: 1,
        totalAmount: Number(formData.totalFees),
        academicYear: "2026-27",
      });
    } catch {
    }

    const newRecord: FeeDemandRecord = {
      id: Date.now(),
      rollNo: formData.rollNo.toUpperCase(),
      name: formData.name,
      branch: formData.branch,
      totalFees: Number(formData.totalFees),
      paidFees: 0,
      dueFees: Number(formData.totalFees),
      lastDate: formData.lastDate,
      status: "OVERDUE",
    };

    setFeeRecords((prev) => {
      const updated = [newRecord, ...prev];
      writeLocal("edusphere_admin_fees", updated);
      return updated;
    });
    setIsModalOpen(false);
    showNotification(`Fee demand of ₹ ${formData.totalFees.toLocaleString("en-IN")} generated for ${formData.rollNo}.`);
    setFormData({ rollNo: "", name: "", branch: "Computer Science", totalFees: 125000, lastDate: "2026-12-15" });
  };

  const totalDemand = feeRecords.reduce((acc, curr) => acc + curr.totalFees, 0);
  const totalCollected = feeRecords.reduce((acc, curr) => acc + curr.paidFees, 0);
  const totalPending = feeRecords.reduce((acc, curr) => acc + curr.dueFees, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Institutional Fee Management &amp; Accounts Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Endpoint: <code className="bg-slate-100 text-blue-700 px-1 py-0.5 rounded font-mono text-xs">POST /api/admin/fees</code> &bull; Fiscal Year 2026-27
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="text-xs font-bold px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          Generate Fee Demand
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600" />
          {notification}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Billed Demand</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
            ₹ {totalDemand.toLocaleString("en-IN")}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Active semester fee structures</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Realized Collection</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1.5">
            ₹ {totalCollected.toLocaleString("en-IN")}
          </div>
          <span className="text-xs text-emerald-600 mt-1 block font-medium">
            {Math.round((totalCollected / (totalDemand || 1)) * 100)}% Realization Rate
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Outstanding Receivables</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1.5">
            ₹ {totalPending.toLocaleString("en-IN")}
          </div>
          <span className="text-xs text-rose-600 mt-1 block font-medium">
            Pending clearance across branches
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 tracking-wide">
            Student Fee Account Ledgers
          </h2>
          <span className="text-xs text-slate-500">
            {feeRecords.length} Student Accounts Enrolled
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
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
                <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-blue-700">
                    {r.rollNo}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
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
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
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
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-bold text-slate-900">Generate Student Fee Demand</h2>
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
                    className="w-full text-xs font-mono font-bold uppercase bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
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
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Department</label>
                <select
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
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
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Last Date</label>
                  <input
                    type="date"
                    required
                    value={formData.lastDate}
                    onChange={(e) => setFormData({ ...formData, lastDate: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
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

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer"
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

