"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PlusIcon, XMarkIcon, CheckIcon } from "@/components/Icons";
import { readLocal, writeLocal } from "@/lib/api";

interface FeeTx {
  receipt: string;
  student: string;
  amount: string;
  mode: string;
  date: string;
  status: "CLEARED" | "PROCESSING";
}

const INITIAL_TXS: FeeTx[] = [
  { receipt: "REC-2026-9812", student: "Aarav Patel (21CS1001)", amount: "₹ 37,500", mode: "UPI (HDFC)", date: "Today 02:15 PM", status: "CLEARED" },
  { receipt: "REC-2026-9811", student: "Sneha Reddy (21IT1024)", amount: "₹ 37,500", mode: "NetBanking", date: "Today 11:40 AM", status: "CLEARED" },
  { receipt: "REC-2026-9810", student: "Vikram Malhotra (21ME1032)", amount: "₹ 25,000", mode: "Demand Draft", date: "Today 10:15 AM", status: "PROCESSING" },
];

const ACC_KEY = "edusphere_accountant_txs";

export default function AccountantDashboardPage() {
  const [recentTransactions, setRecentTransactions] = useState<FeeTx[]>(INITIAL_TXS);
  const [modalOpen, setModalOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [form, setForm] = useState({ student: "", amount: "25000", mode: "Cash / Counter" });

  useEffect(() => {
    const saved = readLocal<FeeTx[] | null>(ACC_KEY, null);
    if (saved) Promise.resolve().then(() => setRecentTransactions(saved));
  }, []);

  const handleClear = (receipt: string) => {
    const updated = recentTransactions.map((tx) =>
      tx.receipt === receipt ? { ...tx, status: "CLEARED" as const } : tx
    );
    setRecentTransactions(updated);
    writeLocal(ACC_KEY, updated);
    setBanner(`Receipt ${receipt} reconciled and marked CLEARED.`);
  };

  const handleAddReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.student.trim()) return;
    const newTx: FeeTx = {
      receipt: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      student: form.student.trim(),
      amount: `₹ ${Number(form.amount || 0).toLocaleString("en-IN")}`,
      mode: form.mode,
      date: "Just now",
      status: form.mode === "Demand Draft" ? "PROCESSING" : "CLEARED",
    };
    const updated = [newTx, ...recentTransactions];
    setRecentTransactions(updated);
    writeLocal(ACC_KEY, updated);
    setModalOpen(false);
    setForm({ student: "", amount: "25000", mode: "Cash / Counter" });
    setBanner(`Receipt ${newTx.receipt} recorded.`);
  };

  const pendingCount = recentTransactions.filter((t) => t.status === "PROCESSING").length;

  const accountStats = [
    { label: "Today's Inflow", val: "₹ 4,85,000", sub: "36 online UPI / NetBanking transactions", color: "text-emerald-700" },
    { label: "Pending Reconciliations", val: `${pendingCount} Receipt${pendingCount === 1 ? "" : "s"}`, sub: "Cheques & Demand Drafts", color: "text-amber-700" },
    { label: "Semester Collection", val: "₹ 2.35 Cr", sub: "82% of target realized", color: "text-blue-700" },
    { label: "Outstanding Dues", val: "₹ 50,00,000", sub: "Defaulter notices dispatched", color: "text-rose-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Bursar &amp; Student Accounts Office
            </h1>
            <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 uppercase">
              Finance Desk
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Accounts &bull; Central Cashier &bull; Real-time Payment Gateway Link
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-xs font-semibold px-3 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Record Receipt
          </button>
          <Link
            href="/admin/fees"
            className="text-xs font-semibold px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
          >
            Manage Fee Demands
          </Link>
        </div>
      </div>

      {banner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {accountStats.map((st) => (
          <div key={st.label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{st.label}</span>
            <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${st.color}`}>{st.val}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">{st.sub}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Real-Time Fee Payment Stream
          </h2>
          <span className="text-xs text-slate-500">Live Gateway Sync</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Receipt Ref</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Payment Channel</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {recentTransactions.map((tx) => (
                <tr key={tx.receipt} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-blue-700">{tx.receipt}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{tx.student}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-800">{tx.amount}</td>
                  <td className="px-4 py-3 text-slate-600">{tx.mode}</td>
                  <td className="px-4 py-3 text-slate-500">{tx.date}</td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        tx.status === "CLEARED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {tx.status === "PROCESSING" ? (
                      <button
                        type="button"
                        onClick={() => handleClear(tx.receipt)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        Verify &amp; Clear
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Reconciled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-sm font-bold text-slate-900">Record Fee Receipt</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddReceipt} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Student &amp; Roll No</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma (21CS1005)"
                  value={form.student}
                  onChange={(e) => setForm({ ...form, student: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Channel</label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option>Cash / Counter</option>
                    <option>UPI</option>
                    <option>NetBanking</option>
                    <option>Demand Draft</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                  Save Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

