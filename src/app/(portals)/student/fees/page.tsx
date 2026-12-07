"use client";

import React, { useState, useEffect } from "react";
import { studentApi, feeApi } from "@/lib/api";
import { CheckIcon, XMarkIcon } from "@/components/Icons";

interface InstallmentRow {
  id: number;
  name: string;
  due: string;
  amount: number;
  paidDate: string;
  status: string;
  action: string;
}

function mapFeeInstallments(raw: any[]): InstallmentRow[] {
  return raw.map((inst: any, idx: number) => {
    const rawStatus = String(inst.status || "DUE").toUpperCase();
    const status =
      rawStatus === "PAID"
        ? "Paid"
        : rawStatus === "UPCOMING"
        ? "Upcoming"
        : "Due";
    const num = inst.installmentNo ?? idx + 1;
    const suffix = num === 1 ? "st" : num === 2 ? "nd" : num === 3 ? "rd" : "th";
    return {
      id: inst.installmentId ?? idx + 1,
      name: `${num}${suffix} Installment`,
      due: inst.dueDate || "-",
      amount: inst.amount ?? 0,
      paidDate: inst.paidDate || "-",
      status,
      action:
        status === "Paid"
          ? "Download Receipt"
          : status === "Due"
          ? "Pay Online Now"
          : "Scheduled",
    };
  });
}

export default function FeesPage() {
  const [installments, setInstallments] = useState<InstallmentRow[]>([]);
  const [totalFees, setTotalFees] = useState(0);
  const [paidFees, setPaidFees] = useState(0);
  const [dueFees, setDueFees] = useState(0);
  const [lastDate, setLastDate] = useState("-");
  const [loaded, setLoaded] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [receiptInst, setReceiptInst] = useState<InstallmentRow | null>(null);

  const fetchFees = async () => {
    try {
      const data = await studentApi.getFees();
      if (data) {
        setTotalFees(data.totalFees ?? 0);
        setPaidFees(data.paidFees ?? 0);
        setDueFees(data.dueFees ?? 0);
        setLastDate(data.lastDate || "-");
        setInstallments(Array.isArray(data.installments) ? mapFeeInstallments(data.installments) : []);
      }
    } catch {
      setTotalFees(0);
      setPaidFees(0);
      setDueFees(0);
      setLastDate("-");
      setInstallments([]);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    let active = true;
    studentApi
      .getFees()
      .then((data) => {
        if (!active || !data) return;
        setTotalFees(data.totalFees ?? 0);
        setPaidFees(data.paidFees ?? 0);
        setDueFees(data.dueFees ?? 0);
        setLastDate(data.lastDate || "-");
        setInstallments(Array.isArray(data.installments) ? mapFeeInstallments(data.installments) : []);
      })
      .catch(() => {
        if (!active) return;
        setTotalFees(0);
        setPaidFees(0);
        setDueFees(0);
        setLastDate("-");
        setInstallments([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePay = async (inst: InstallmentRow) => {
    if (inst.status === "Paid") {
      setReceiptInst(inst);
      return;
    }
    if (inst.status !== "Due") return;

    setIsPaying(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      await feeApi.payInstallment({
        installmentId: inst.id,
        amount: inst.amount,
        paymentMode: "UPI",
      });
      await fetchFees();
      setStatusBanner(`Payment of ₹ ${inst.amount.toLocaleString("en-IN")} successful for ${inst.name}.`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Payment failed.");
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded border border-[#D9D4CA]">
        <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
          Fee Ledger &amp; Installment Schedule
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Academic tuition ledger synchronized with Accounts Desk
        </p>
      </div>

      {statusBanner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-semibold flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {errorBanner && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs font-semibold">
          {errorBanner}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Annual Fee</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#141B24] mt-1.5">
            {loaded ? `₹ ${totalFees.toLocaleString("en-IN")}` : "—"}
          </div>
          <span className="text-xs text-slate-400 mt-1 block">Full academic tuition &amp; lab</span>
        </div>
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Paid Fees</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1.5">
            {loaded ? `₹ ${paidFees.toLocaleString("en-IN")}` : "—"}
          </div>
          <span className="text-xs text-emerald-700 font-medium mt-1 block">Cleared installments</span>
        </div>
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Due Fees</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-1.5">
            {loaded ? `₹ ${dueFees.toLocaleString("en-IN")}` : "—"}
          </div>
          <span className="text-xs text-red-500 font-medium mt-1 block">Remaining payable balance</span>
        </div>
        <div className="bg-white p-5 rounded border border-[#D9D4CA]">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Last Date</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#1B365D] mt-1.5">{lastDate}</div>
          <span className="text-xs text-slate-400 mt-1 block">Before semester examination</span>
        </div>
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-[#D9D4CA] text-slate-600 font-bold uppercase tracking-wider text-[11px]">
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
              {installments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {loaded ? "No fee structure assigned to your student account yet." : "Loading fee ledger..."}
                  </td>
                </tr>
              ) : (
                installments.map((inst) => (
                  <tr key={inst.id} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-[#141B24]">{inst.name}</td>
                    <td className="py-3 px-4 text-slate-600">{inst.due}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#141B24]">₹ {inst.amount.toLocaleString("en-IN")}</td>
                    <td className="py-3 px-4 text-slate-500 font-mono">{inst.paidDate}</td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
                          inst.status === "Paid"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : inst.status === "Due"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-slate-100 text-slate-600 border-[#D9D4CA]"
                        }`}
                      >
                        {inst.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={isPaying || inst.status === "Upcoming"}
                        onClick={() => handlePay(inst)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-md cursor-pointer transition ${
                          inst.status === "Paid"
                            ? "text-[#1B365D] hover:text-blue-800 bg-blue-50 hover:bg-blue-100"
                            : inst.status === "Due"
                            ? "text-white bg-[#1B365D] hover:bg-[#142947]"
                            : "text-slate-400 bg-slate-100 cursor-not-allowed"
                        }`}
                      >
                        {inst.action}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {receiptInst && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">Fee Payment Receipt</h2>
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
                <span className="font-mono font-bold text-[#1B365D]">REC-{receiptInst.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Installment:</span>
                <span className="font-bold text-[#141B24]">{receiptInst.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-mono font-bold text-emerald-700">₹ {receiptInst.amount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paid Date:</span>
                <span className="font-mono">{receiptInst.paidDate}</span>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#D9D4CA]">
                <button
                  type="button"
                  onClick={() => setReceiptInst(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void feeApi.downloadReceiptPdf(receiptInst.id).catch(() => window.print())
                  }
                  className="px-4 py-2 text-xs font-bold bg-[#1B365D] text-white rounded hover:bg-[#142947] cursor-pointer"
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
