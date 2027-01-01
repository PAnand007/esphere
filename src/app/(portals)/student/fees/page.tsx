"use client";

import React, { useState, useEffect } from "react";
import { studentApi, feeApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
          ? "View Receipt"
          : status === "Due"
          ? "Pay Now"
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
        setInstallments(
          Array.isArray(data.installments)
            ? mapFeeInstallments(data.installments)
            : []
        );
      }
    } catch (err: unknown) {
      setErrorBanner(
        err instanceof Error ? err.message : "Could not load fee ledger."
      );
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
        setInstallments(
          Array.isArray(data.installments)
            ? mapFeeInstallments(data.installments)
            : []
        );
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorBanner(
          err instanceof Error ? err.message : "Could not load fee ledger."
        );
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
      setStatusBanner(
        `Paid ₹ ${inst.amount.toLocaleString("en-IN")} for ${inst.name}.`
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Payment failed.");
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
          Fee Ledger &amp; Installments
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Tuition installments and payment receipts from the Accounts Office
        </p>
      </div>

      {statusBanner && <StatusBanner tone="ok">{statusBanner}</StatusBanner>}
      {errorBanner && <StatusBanner tone="err">{errorBanner}</StatusBanner>}

      <div className="grid grid-cols-2 lg:grid-cols-4 border border-line rounded-sm bg-surface divide-y lg:divide-y-0 lg:divide-x divide-line">
        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Total Annual Fee
          </span>
          <div className="text-lg sm:text-xl font-bold text-ink font-mono mt-1">
            {loaded ? `₹ ${totalFees.toLocaleString("en-IN")}` : "—"}
          </div>
        </div>
        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Paid Fees
          </span>
          <div className="text-lg sm:text-xl font-bold text-ok font-mono mt-1">
            {loaded ? `₹ ${paidFees.toLocaleString("en-IN")}` : "—"}
          </div>
        </div>
        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Due Balance
          </span>
          <div
            className={`text-lg sm:text-xl font-bold font-mono mt-1 ${
              dueFees > 0 ? "text-err" : "text-ink"
            }`}
          >
            {loaded ? `₹ ${dueFees.toLocaleString("en-IN")}` : "—"}
          </div>
        </div>
        <div className="p-4">
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Due Date
          </span>
          <div className="text-lg sm:text-xl font-bold text-accent font-mono mt-1">
            {lastDate}
          </div>
        </div>
      </div>

      <div className="erp-ledger">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="py-3 px-4">Installment</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Paid Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {installments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No fee schedule assigned to your account."
                      : "Loading fee ledger..."}
                  </td>
                </tr>
              ) : (
                installments.map((inst) => (
                  <tr key={inst.id} className="hover:bg-surface-muted">
                    <td className="py-3 px-4 font-bold text-ink">
                      {inst.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-muted">
                      {inst.due}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-ink">
                      ₹ {inst.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4 text-ink-muted font-mono">
                      {inst.paidDate}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`erp-stamp ${
                          inst.status === "Paid"
                            ? "erp-stamp-ok"
                            : inst.status === "Due"
                            ? "erp-stamp-err"
                            : ""
                        }`}
                      >
                        {inst.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={isPaying || inst.status === "Upcoming"}
                        onClick={() => void handlePay(inst)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-sm ${
                          inst.status === "Paid"
                            ? "erp-btn-secondary text-accent"
                            : inst.status === "Due"
                            ? "erp-btn-primary"
                            : "bg-surface-muted text-ink-muted border border-line cursor-not-allowed"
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

      <Modal
        open={Boolean(receiptInst)}
        onClose={() => setReceiptInst(null)}
        title="Fee Payment Receipt"
      >
        {receiptInst && (
          <div className="p-5 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-muted">Receipt No:</span>
              <span className="font-mono font-bold text-accent">
                REC-{receiptInst.id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Installment:</span>
              <span className="font-bold text-ink">{receiptInst.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Amount Paid:</span>
              <span className="font-mono font-bold text-ok">
                ₹ {receiptInst.amount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Paid Date:</span>
              <span className="font-mono">{receiptInst.paidDate}</span>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setReceiptInst(null)}
                className="erp-btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() =>
                  void feeApi
                    .downloadReceiptPdf(receiptInst.id)
                    .catch(() => window.print())
                }
                className="erp-btn-primary px-4 py-2 text-xs font-bold"
              >
                Download Receipt PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
