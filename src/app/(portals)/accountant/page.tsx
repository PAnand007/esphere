"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PlusIcon, XMarkIcon, CheckIcon, ArrowDownTrayIcon } from "@/components/Icons";
import { accountantApi } from "@/lib/api";

interface FeeTx {
  receipt: string;
  student: string;
  amount: string;
  mode: string;
  date: string;
  status: "CLEARED" | "PROCESSING";
}

export default function AccountantDashboardPage() {
  const [recentTransactions, setRecentTransactions] = useState<FeeTx[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({ student: "", amount: "25000", mode: "Cash / Counter" });
  const [ledgerSummary, setLedgerSummary] = useState<{
    todaysInflow: string;
    semesterCollection: string;
    outstandingDues: string;
    efficiency: string;
  } | null>(null);

  const loadLedger = async () => {
    try {
      const data = await accountantApi.getTransactions();
      if (data) {
        setLedgerSummary({
          todaysInflow: `₹ ${(data.todaysInflow ?? 0).toLocaleString("en-IN")}`,
          semesterCollection: `₹ ${(data.semesterCollection ?? 0).toLocaleString("en-IN")}`,
          outstandingDues: `₹ ${(data.outstandingDues ?? 0).toLocaleString("en-IN")}`,
          efficiency: `${data.collectionEfficiency ?? 0}% collected`,
        });
        setRecentTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load transactions.");
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    let active = true;
    accountantApi
      .getTransactions()
      .then((data) => {
        if (!active || !data) return;
        setLedgerSummary({
          todaysInflow: `₹ ${(data.todaysInflow ?? 0).toLocaleString("en-IN")}`,
          semesterCollection: `₹ ${(data.semesterCollection ?? 0).toLocaleString("en-IN")}`,
          outstandingDues: `₹ ${(data.outstandingDues ?? 0).toLocaleString("en-IN")}`,
          efficiency: `${data.collectionEfficiency ?? 0}% collected`,
        });
        setRecentTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : "Failed to load transactions.");
        }
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleClear = async (receipt: string) => {
    try {
      await accountantApi.clearTransaction(receipt);
      await loadLedger();
      setBanner(`Receipt ${receipt} reconciled and marked CLEARED.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to clear receipt.");
    }
  };

  const handleAddReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.student.trim()) return;
    try {
      const created = await accountantApi.createTransaction({
        student: form.student.trim(),
        amount: Number(form.amount || 0),
        mode: form.mode,
      });
      await loadLedger();
      setModalOpen(false);
      setForm({ student: "", amount: "25000", mode: "Cash / Counter" });
      setBanner(`Receipt ${created.receipt} recorded.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to record receipt.");
    }
  };

  const pendingCount = recentTransactions.filter((t) => t.status === "PROCESSING").length;

  const accountStats = [
    { label: "Today's Inflow", val: ledgerSummary ? ledgerSummary.todaysInflow : "—", sub: "Cleared gateway & counter receipts", color: "text-emerald-700" },
    { label: "Pending Reconciliations", val: loaded ? `${pendingCount} Receipt${pendingCount === 1 ? "" : "s"}` : "—", sub: "Cheques & Demand Drafts", color: "text-amber-700" },
    { label: "Semester Collection", val: ledgerSummary ? ledgerSummary.semesterCollection : "—", sub: ledgerSummary ? ledgerSummary.efficiency : "—", color: "text-[#1B365D]" },
    { label: "Outstanding Dues", val: ledgerSummary ? ledgerSummary.outstandingDues : "—", sub: "Unsettled balances", color: "text-rose-700" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Bursar &amp; Student Accounts Office
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Central Cashier Counter &amp; Payment Reconciliation Ledger
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void accountantApi
                .exportTransactionsCsv()
                .catch((err: unknown) =>
                  setErrorMsg(
                    err instanceof Error ? err.message : "Could not export ledger CSV."
                  )
                )
            }
            className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-[#F9F8F5] text-[#141B24] rounded-sm hover:border-[#1B365D] flex items-center gap-1 cursor-pointer"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-xs font-semibold px-3 py-2 bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] transition-colors flex items-center gap-1 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Record Receipt
          </button>
          <Link
            href="/admin/fees"
            className="text-xs font-semibold px-3 py-2 border border-[#D9D4CA] bg-white text-[#1B365D] rounded-sm hover:border-[#1B365D]"
          >
            Manage Fee Demands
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
        {accountStats.map((st) => (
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
            Fee Receipt Ledger
          </h2>
          <span className="text-xs text-slate-500">Counter &amp; Gateway Entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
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
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    {loaded ? "No fee receipts recorded yet." : "Loading transactions..."}
                  </td>
                </tr>
              ) : (
                recentTransactions.map((tx) => (
                  <tr key={tx.receipt} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">{tx.receipt}</td>
                    <td className="px-4 py-3 font-bold text-[#141B24]">{tx.student}</td>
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
                          className="text-xs font-bold text-[#1B365D] hover:text-blue-800 cursor-pointer"
                        >
                          Verify &amp; Clear
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Reconciled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">Record Fee Receipt</h2>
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
                  className="w-full border border-slate-300 rounded px-3 py-2 text-[#141B24]"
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
                    className="w-full border border-slate-300 rounded px-3 py-2 font-mono font-bold text-[#141B24]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Channel</label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-[#141B24]"
                  >
                    <option>Cash / Counter</option>
                    <option>UPI</option>
                    <option>NetBanking</option>
                    <option>Demand Draft</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#D9D4CA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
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
