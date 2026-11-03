"use client";

import React, { useState } from "react";
import {
  BuildingLibraryIcon,
  MagnifyingGlassIcon,
  CheckIcon,
} from "@/components/Icons";

interface BookRecord {
  isbn: string;
  title: string;
  author: string;
  department: string;
  totalCopies: number;
  availableCopies: number;
}

const INITIAL_CATALOG: BookRecord[] = [
  { isbn: "978-0131103627", title: "The C Programming Language (2nd Ed)", author: "Brian Kernighan & Dennis Ritchie", department: "Computer Science", totalCopies: 25, availableCopies: 8 },
  { isbn: "978-0262033848", title: "Introduction to Algorithms (CLRS 3rd Ed)", author: "Cormen, Leiserson, Rivest, Stein", department: "Computer Science", totalCopies: 30, availableCopies: 4 },
  { isbn: "978-0133591620", title: "Operating System Concepts (Silberschatz)", author: "Abraham Silberschatz, Peter Galvin", department: "Computer Science", totalCopies: 20, availableCopies: 11 },
  { isbn: "978-0131429383", title: "Computer Networks (5th Ed)", author: "Andrew S. Tanenbaum", department: "Information Tech", totalCopies: 18, availableCopies: 5 },
  { isbn: "978-0070146143", title: "Digital Integrated Circuits: A Design Perspective", author: "Jan M. Rabaey", department: "Electronics", totalCopies: 15, availableCopies: 7 },
];

export default function LibrarianDashboardPage() {
  const [catalog] = useState<BookRecord[]>(INITIAL_CATALOG);
  const [search, setSearch] = useState("");

  const libraryStats = [
    { label: "Total Physical Books", val: "42,500", sub: "Cataloged across 18 stacks", color: "text-blue-700" },
    { label: "Active Book Loans", val: "1,240", sub: "Students & faculty checkouts", color: "text-indigo-700" },
    { label: "Overdue Returns", val: "38 Books", sub: "Automated SMS alerts sent", color: "text-rose-700" },
    { label: "IEEE / ACM Digital Access", val: "Active", sub: "Institutional subscription", color: "text-emerald-700" },
  ];

  const filteredCatalog = catalog.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.isbn.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Central University Library Desk
            </h1>
            <span className="bg-blue-100 text-blue-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-blue-200 uppercase">
              Librarian Portal
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            RFID Circulation Desk &bull; Digital Repository &bull; OPAC System
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg border border-slate-200">
            Library Open: 08:00 AM - 11:00 PM
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {libraryStats.map((st) => (
          <div key={st.label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{st.label}</span>
            <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${st.color}`}>{st.val}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">{st.sub}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h2 className="text-sm font-bold text-slate-900">
            Circulation Catalog &amp; Book Availability (OPAC)
          </h2>

          <div className="relative w-full sm:w-72">
            <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ISBN, title, author..."
              className="w-full text-xs bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">ISBN</th>
                <th className="px-4 py-3">Book Title</th>
                <th className="px-4 py-3">Author(s)</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-center">Available / Total</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredCatalog.map((bk) => (
                <tr key={bk.isbn} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-slate-500">{bk.isbn}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{bk.title}</td>
                  <td className="px-4 py-3 text-slate-600">{bk.author}</td>
                  <td className="px-4 py-3 text-slate-500">{bk.department}</td>
                  <td className="px-4 py-3 text-center font-mono font-bold text-slate-800">
                    {bk.availableCopies} / {bk.totalCopies}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        bk.availableCopies > 0
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {bk.availableCopies > 0 ? "IN STOCK" : "LOANED OUT"}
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

