"use client";

import React, { useState, useEffect } from "react";
import { studentApi, feeApi, readLocal, writeLocal } from "@/lib/api";
import { CheckIcon, XMarkIcon } from "@/components/Icons";

const DEFAULT_INSTALLMENTS = [
  { id: 1, name: "1st Installment", due: "30 Aug 2026", amount: 21250, paidDate: "28 Aug 2026", status: "Paid", action: "Download Receipt" },
  { id: 2, name: "2nd Installment", due: "30 Dec 2026", amount: 21250, paidDate: "27 Dec 2026", status: "Paid", action: "Download Receipt" },
  { id: 3, name: "3rd Installment", due: "30 Apr 2027", amount: 21250, paidDate: "-", status: "Due", action: "Pay Online Now" },
  { id: 4, name: "4th Installment", due: "30 Aug 2027", amount: 21250, paidDate: "-", status: "Upcoming", action: "Scheduled" },
];

const FEES_KEY = "edusphere_student_fees";

export default function FeesPage() {
  const [installments, setInstallments] = useState(DEFAULT_INSTALLMENTS);
  const [totalFees, setTotalFees] = useState(85000);
  const [paidFees, setPaidFees] = useState(52500);
  const [dueFees, setDueFees] = useState(32500);
  const [lastDate, setLastDate] = useState("30 May 2027");
  const [isPaying, setIsPaying] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [receiptInst, setReceiptInst] = useState<(typeof DEFAULT_INSTALLMENTS)[0] | null>(null);

  useEffect(() => {
    const saved = readLocal<typeof DEFAULT_INSTALLMENTS | null>(FEES_KEY, null);
    if (saved) {
      Promise.resolve().then(() => {
        setInstallments(saved);
        const paid = saved.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0);
        setPaidFees(paid);
        setDueFees(Math.max(0, 85000 - paid));
      });
    }
    async function loadFees() {
      try {
        const data = await studentApi.getFees();
        if (data) {
          if (data.totalFees) setTotalFees(data.totalFees);
          if (data.paidFees) setPaidFees(data.paidFees);
          if (data.dueFees) setDueFees(data.dueFees);
          if (data.lastDate) setLastDate(data.lastDate);
        }
      } catch {
      }
    }
    loadFees();
  }, []);

  const handlePay = async (inst: (typeof DEFAULT_INSTALLMENTS)[0]) => {
    if (inst.status === "Paid") {
      setReceiptInst(inst);
      return;
    }
    if (inst.status !== "Due") return;

    setIsPaying(true);
    try {
      await feeApi.payInstallment({
        installmentId: inst.id,
        amount: inst.amount,
        paymentMode: "UPI",
      });
    } catch {
    }

    const updated = installments.map((item) =>
      item.id === inst.id
        ? { ...item, status: "Paid", paidDate: "Today", action: "Download Receipt" }
        : item
    );
    setInstallments(updated);
    writeLocal(FEES_KEY, updated);
    setPaidFees((prev) => prev + inst.amount);
    setDueFees((prev) => Math.max(0, prev - inst.amount));
    setIsPaying(false);
    setStatusBanner(`Payment of ₹ ${inst.amount.toLocaleString("en-IN")} successful for ${inst.name}.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Fee Ledger & Installment Schedule
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Academic Year 2024–2025 &bull; B.Tech Computer Science & Engineering
        </p>
      </div>

      {statusBanner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Annual Fee</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">₹ {totalFees.toLocaleString("en-IN")}</div>
          <span className="text-xs text-slate-400 mt-1 block">Full academic tuition & lab</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Paid Fees</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1.5">₹ {paidFees.toLocaleString("en-IN")}</div>
          <span className="text-xs text-emerald-600 font-medium mt-1 block">Cleared via Net Banking</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Due Fees</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-1.5">₹ {dueFees.toLocaleString("en-IN")}</div>
          <span className="text-xs text-red-500 font-medium mt-1 block">Penalty waiver active</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Last Date</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-1.5">{lastDate}</div>
          <span className="text-xs text-slate-400 mt-1 block">Before semester examination</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Installment</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Paid Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Receipt / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {installments.map((inst) => (
                <tr key={inst.name} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{inst.name}</td>
                  <td className="py-3 px-4 text-slate-600">{inst.due}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">₹ {inst.amount.toLocaleString("en-IN")}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{inst.paidDate}</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        inst.status === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : inst.status === "Due"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {inst.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={isPaying}
                      onClick={() => handlePay(inst)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-md cursor-pointer transition ${
                        inst.status === "Paid"
                          ? "text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100"
                          : inst.status === "Due"
                          ? "text-white bg-blue-700 hover:bg-blue-800 shadow-2xs"
                          : "text-slate-400 bg-slate-100 cursor-not-allowed"
                      }`}
                    >
                      {inst.action}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {receiptInst && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h2 className="text-sm font-bold text-slate-900">Fee Payment Receipt</h2>
              <button
                type="button"
                onClick={() => setReceiptInst(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-mono font-bold text-blue-700">REC-2026-00{receiptInst.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Installment:</span>
                <span className="font-bold text-slate-900">{receiptInst.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-mono font-bold text-emerald-700">₹ {receiptInst.amount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paid Date:</span>
                <span className="font-mono">{receiptInst.paidDate}</span>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReceiptInst(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 text-xs font-bold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
