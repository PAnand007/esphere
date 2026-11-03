"use client";

import React from "react";
import Link from "next/link";
import {
  CreditCardIcon,
  DocumentCheckIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export default function AccountantDashboardPage() {
  const accountStats = [
    { label: "Today's Inflow", val: "₹ 4,85,000", sub: "36 online UPI / NetBanking transactions", color: "text-emerald-700" },
    { label: "Pending Reconciliations", val: "12 Receipts", sub: "Cheques & Demand Drafts", color: "text-amber-700" },
    { label: "Semester Collection", val: "₹ 2.35 Cr", sub: "82% of target realized", color: "text-blue-700" },
    { label: "Outstanding Dues", val: "₹ 50,00,000", sub: "Defaulter notices dispatched", color: "text-rose-700" },
  ];

  const recentTransactions = [
    { receipt: "REC-2026-9812", student: "Aarav Patel (21CS1001)", amount: "₹ 37,500", mode: "UPI (HDFC)", date: "Today 02:15 PM", status: "CLEARED" },
    { receipt: "REC-2026-9811", student: "Sneha Reddy (21IT1024)", amount: "₹ 37,500", mode: "NetBanking", date: "Today 11:40 AM", status: "CLEARED" },
    { receipt: "REC-2026-9810", student: "Vikram Malhotra (21ME1032)", amount: "₹ 25,000", mode: "Demand Draft", date: "Today 10:15 AM", status: "PROCESSING" },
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

        <Link
          href="/admin/fees"
          className="text-xs font-semibold px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
        >
          Manage Fee Demands
        </Link>
      </div>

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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

