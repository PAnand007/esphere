"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PlusIcon, ArrowDownTrayIcon } from "@/components/Icons";
import { accountantApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
  const [form, setForm] = useState({
    student: "",
    amount: "25000",
    mode: "Cash / Counter",
  });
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
          semesterCollection: `₹ ${(data.semesterCollection ?? 0).toLocaleString(
            "en-IN"
          )}`,
          outstandingDues: `₹ ${(data.outstandingDues ?? 0).toLocaleString(
            "en-IN"
          )}`,
          efficiency: `${data.collectionEfficiency ?? 0}% collected`,
        });
        setRecentTransactions(
          Array.isArray(data.transactions) ? data.transactions : []
        );
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load transactions."
      );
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
          semesterCollection: `₹ ${(data.semesterCollection ?? 0).toLocaleString(
            "en-IN"
          )}`,
          outstandingDues: `₹ ${(data.outstandingDues ?? 0).toLocaleString(
            "en-IN"
          )}`,
          efficiency: `${data.collectionEfficiency ?? 0}% collected`,
        });
        setRecentTransactions(
          Array.isArray(data.transactions) ? data.transactions : []
        );
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Could not load transactions."
          );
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
    setErrorMsg(null);
    try {
      await accountantApi.clearTransaction(receipt);
      await loadLedger();
      setBanner(`Receipt ${receipt} marked CLEARED.`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not clear receipt."
      );
    }
  };

  const handleAddReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.student.trim()) return;
    setErrorMsg(null);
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
      setErrorMsg(
        err instanceof Error ? err.message : "Could not record receipt."
      );
    }
  };

  const pendingCount = recentTransactions.filter(
    (t) => t.status === "PROCESSING"
  ).length;

  const accountStats = [
    {
      label: "Today's Inflow",
      val: ledgerSummary ? ledgerSummary.todaysInflow : "—",
      sub: "Cleared receipts today",
      tone: "text-ok",
    },
    {
      label: "Pending Reconciliations",
      val: loaded
        ? `${pendingCount} Receipt${pendingCount === 1 ? "" : "s"}`
        : "—",
      sub: "Cheques and drafts",
      tone: "text-warn",
    },
    {
      label: "Semester Collection",
      val: ledgerSummary ? ledgerSummary.semesterCollection : "—",
      sub: ledgerSummary ? ledgerSummary.efficiency : "—",
      tone: "text-accent",
    },
    {
      label: "Outstanding Dues",
      val: ledgerSummary ? ledgerSummary.outstandingDues : "—",
      sub: "Unsettled balances",
      tone: "text-err",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Accounts &amp; Fee Ledger
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Cashier receipts, channel settlement, and CSV ledger exports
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
                    err instanceof Error
                      ? err.message
                      : "Could not export ledger CSV."
                  )
                )
            }
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 flex items-center gap-1"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="erp-btn-primary text-xs font-semibold px-3 py-2 flex items-center gap-1"
          >
            <PlusIcon className="w-4 h-4" />
            Record Receipt
          </button>
          <Link
            href="/admin/fees"
            className="erp-btn-secondary text-xs font-semibold px-3 py-2 text-accent"
          >
            Fee Demands
          </Link>
        </div>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        {accountStats.map((st) => (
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
          <h2 className="text-sm font-bold text-ink">Fee Receipt Ledger</h2>
          <span className="text-xs font-mono text-ink-muted">
            {recentTransactions.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">Receipt Ref</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No fee receipts recorded yet."
                      : "Loading transactions..."}
                  </td>
                </tr>
              ) : (
                recentTransactions.map((tx) => (
                  <tr key={tx.receipt} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-accent">
                      {tx.receipt}
                    </td>
                    <td className="px-4 py-3 font-bold text-ink">
                      {tx.student}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-ink">
                      {tx.amount}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{tx.mode}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">
                      {tx.date}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          tx.status === "CLEARED"
                            ? "erp-stamp-ok"
                            : "erp-stamp-warn"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {tx.status === "PROCESSING" ? (
                        <button
                          type="button"
                          onClick={() => void handleClear(tx.receipt)}
                          className="text-xs font-bold text-accent underline hover:no-underline cursor-pointer"
                        >
                          Mark Cleared
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-ink-muted">
                          Cleared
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Fee Receipt"
      >
        <form onSubmit={handleAddReceipt} className="p-5 space-y-4 text-xs">
          <div>
            <label
              htmlFor="tx-student"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Student &amp; Roll No
            </label>
            <input
              id="tx-student"
              type="text"
              required
              placeholder="Rahul Sharma (21CS1005)"
              value={form.student}
              onChange={(e) => setForm({ ...form, student: e.target.value })}
              className="erp-input text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-amount"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Amount (₹)
              </label>
              <input
                id="tx-amount"
                type="number"
                required
                min={100}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="erp-input text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label
                htmlFor="tx-mode"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Channel
              </label>
              <select
                id="tx-mode"
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="erp-input text-xs"
              >
                <option>Cash / Counter</option>
                <option>UPI</option>
                <option>NetBanking</option>
                <option>Demand Draft</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary px-4 py-2 font-bold">
              Save Receipt
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
