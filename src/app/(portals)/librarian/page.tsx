"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  XMarkIcon,
  CheckIcon,
} from "@/components/Icons";
import { libraryApi, BookLoanRecord } from "@/lib/api";

interface BookRecord {
  isbn: string;
  title: string;
  author: string;
  department: string;
  totalCopies: number;
  availableCopies: number;
}

export default function LibrarianDashboardPage() {
  const [catalog, setCatalog] = useState<BookRecord[]>([]);
  const [loans, setLoans] = useState<BookLoanRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [issuingBook, setIssuingBook] = useState<BookRecord | null>(null);
  const [issueForm, setIssueForm] = useState({ borrower: "", dueDate: "" });
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    isbn: "",
    title: "",
    author: "",
    department: "Computer Science",
    copies: 10,
  });

  const loadLibraryData = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [catRes, loanRes] = await Promise.all([
        libraryApi.getCatalog(),
        libraryApi.getLoans().catch(() => [] as BookLoanRecord[]),
      ]);
      if (catRes && Array.isArray(catRes.books)) setCatalog(catRes.books);
      setLoans(Array.isArray(loanRes) ? loanRes : []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load library catalog.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadLibraryData());
  }, [loadLibraryData]);

  const handleReturnCatalogCopy = async (isbn: string) => {
    setErrorMsg(null);
    try {
      await libraryApi.returnBook(isbn);
      await loadLibraryData();
      setBanner(`Returned copy for ISBN ${isbn}.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Circulation update failed.");
    }
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issuingBook) return;
    setErrorMsg(null);
    try {
      await libraryApi.issueBook(issuingBook.isbn, {
        borrower: issueForm.borrower.trim() || undefined,
        dueDate: issueForm.dueDate.trim() || undefined,
      });
      await loadLibraryData();
      setBanner(`Issued "${issuingBook.title}" to ${issueForm.borrower.trim() || "Walk-in Member"}.`);
      setIssuingBook(null);
      setIssueForm({ borrower: "", dueDate: "" });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not issue book copy.");
    }
  };

  const handleReturnLoan = async (loanId: number) => {
    setErrorMsg(null);
    try {
      const returned = await libraryApi.returnLoan(loanId);
      await loadLibraryData();
      setBanner(
        returned.fineAmount > 0
          ? `Loan #${loanId} returned with Rs ${returned.fineAmount} fine.`
          : `Loan #${loanId} marked returned.`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not return loan.");
    }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.isbn.trim() || !form.title.trim()) return;
    setErrorMsg(null);
    const copies = Math.max(1, Number(form.copies) || 1);
    try {
      const created = await libraryApi.addBook({
        isbn: form.isbn.trim(),
        title: form.title.trim(),
        author: form.author.trim() || "Staff",
        department: form.department,
        totalCopies: copies,
      });
      setCatalog((prev) => [created, ...prev]);
      setModalOpen(false);
      setForm({ isbn: "", title: "", author: "", department: "Computer Science", copies: 10 });
      setBanner(`Added "${created.title}" to catalog.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to add book.");
    }
  };

  const totalPhysicalCopies = catalog.reduce((s, b) => s + b.totalCopies, 0);
  const activeLoans = catalog.reduce((s, b) => s + (b.totalCopies - b.availableCopies), 0);

  const libraryStats = [
    { label: "Total Catalog Copies", val: loaded ? totalPhysicalCopies.toLocaleString("en-IN") : "—", sub: `${catalog.length} unique titles`, color: "text-[#1B365D]" },
    { label: "Active Book Loans", val: loaded ? String(activeLoans) : "—", sub: "Students & faculty checkouts", color: "text-indigo-700" },
    { label: "Available Copies", val: loaded ? String(totalPhysicalCopies - activeLoans) : "—", sub: "Ready for issue", color: "text-rose-700" },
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
      <div className="bg-white p-6 rounded border border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141B24] tracking-tight">
            Central Library Circulation Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Catalog Inventory, Issue Register &amp; OPAC Operations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 bg-slate-100 text-slate-700 rounded border border-[#D9D4CA]">
            Library Open: 08:00 AM - 11:00 PM
          </span>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-xs font-bold px-3 py-1.5 bg-[#1B365D] text-white rounded hover:bg-[#142947] flex items-center gap-1 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            Add Book
          </button>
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
        {libraryStats.map((st) => (
          <div key={st.label} className="bg-white p-5 rounded border border-[#D9D4CA]">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{st.label}</span>
            <div className={`text-2xl sm:text-3xl font-extrabold mt-1.5 ${st.color}`}>{st.val}</div>
            <span className="text-[11px] text-slate-500 mt-1 block">{st.sub}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h2 className="text-sm font-bold text-[#141B24]">
            Circulation Catalog &amp; Book Availability (OPAC)
          </h2>

          <div className="relative w-full sm:w-72">
            <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ISBN, title, author..."
              className="w-full text-xs bg-white border border-[#D9D4CA] rounded pl-9 pr-3 py-1.5 text-[#141B24] focus:outline-hidden focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">ISBN</th>
                <th className="px-4 py-3">Book Title</th>
                <th className="px-4 py-3">Author(s)</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-center">Available / Total</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Circulation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredCatalog.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    {loaded ? "No books found in OPAC catalog." : "Loading library catalog..."}
                  </td>
                </tr>
              ) : (
                filteredCatalog.map((bk) => (
                  <tr key={bk.isbn} className="hover:bg-[#F9F8F5]/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-500">{bk.isbn}</td>
                    <td className="px-4 py-3 font-bold text-[#141B24]">{bk.title}</td>
                    <td className="px-4 py-3 text-slate-600">{bk.author}</td>
                    <td className="px-4 py-3 text-slate-500">{bk.department}</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-slate-800">
                      {bk.availableCopies} / {bk.totalCopies}
                    </td>
                    <td className="px-4 py-3 text-center">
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
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={bk.availableCopies === 0}
                          onClick={() => {
                            setIssuingBook(bk);
                            setIssueForm({ borrower: "", dueDate: "" });
                          }}
                          className="px-2 py-1 text-[11px] font-bold bg-blue-50 text-[#1B365D] rounded-sm hover:bg-blue-100 disabled:opacity-40 cursor-pointer"
                        >
                          Issue
                        </button>
                        <button
                          type="button"
                          disabled={bk.availableCopies >= bk.totalCopies}
                          onClick={() => handleReturnCatalogCopy(bk.isbn)}
                          className="px-2 py-1 text-[11px] font-bold bg-slate-100 text-slate-700 rounded-sm hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                        >
                          Return
                        </button>
                      </div>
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
              <h2 className="text-sm font-bold text-[#141B24]">Add Book to OPAC</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddBook} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">ISBN</label>
                <input
                  type="text"
                  required
                  placeholder="978-0132350884"
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-[#141B24]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Book Title</label>
                <input
                  type="text"
                  required
                  placeholder="Clean Code"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-[#141B24]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Author</label>
                  <input
                    type="text"
                    placeholder="Robert C. Martin"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-[#141B24]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Total Copies</label>
                  <input
                    type="number"
                    min={1}
                    value={form.copies}
                    onChange={(e) => setForm({ ...form, copies: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-[#141B24]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#D9D4CA]">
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
                  Add Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-sm border border-[#D9D4CA] overflow-hidden">
        <div className="p-4 bg-[#F9F8F5] border-b border-[#D9D4CA] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#141B24]">
            Circulation Loan Register
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {loans.filter((l) => l.status !== "RETURNED").length} active loans
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F8F5] text-slate-600 border-b border-[#D9D4CA] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Loan ID</th>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">Borrower</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3 text-right">Fine</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    {loaded ? "No book loans recorded." : "Loading loan register..."}
                  </td>
                </tr>
              ) : (
                loans.map((ln) => (
                  <tr key={ln.loanId} className="hover:bg-[#F9F8F5]/80">
                    <td className="px-4 py-3 font-mono font-bold text-[#1B365D]">
                      #{ln.loanId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#141B24]">{ln.bookTitle}</div>
                      <div className="text-[11px] font-mono text-slate-500">{ln.isbn}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{ln.borrower}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">{ln.issuedAt}</td>
                    <td className="px-4 py-3 font-mono text-slate-700">{ln.dueDate}</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {ln.fineAmount > 0 ? `Rs ${ln.fineAmount}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider ${
                          ln.status === "RETURNED"
                            ? "bg-emerald-100 text-emerald-800"
                            : ln.status === "OVERDUE"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {ln.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {ln.status !== "RETURNED" ? (
                        <button
                          type="button"
                          onClick={() => handleReturnLoan(ln.loanId)}
                          className="text-xs font-bold text-[#1B365D] hover:underline cursor-pointer"
                        >
                          Mark Returned
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-500">
                          {ln.returnedAt || "Returned"}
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

      {issuingBook && (
        <div className="fixed inset-0 bg-[#141B24]/45 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-[#D9D4CA] max-w-md w-full overflow-hidden">
            <div className="p-4 border-b border-[#D9D4CA] flex items-center justify-between bg-[#F9F8F5]">
              <h2 className="text-sm font-bold text-[#141B24]">
                Issue Book Copy
              </h2>
              <button
                type="button"
                onClick={() => setIssuingBook(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleIssueSubmit} className="p-5 space-y-3 text-xs">
              <div className="p-3 bg-[#F9F8F5] border border-[#ECE9E2] rounded-sm">
                <div className="font-bold text-[#141B24]">{issuingBook.title}</div>
                <div className="font-mono text-[11px] text-slate-500">
                  ISBN {issuingBook.isbn}
                </div>
              </div>
              <div>
                <label
                  htmlFor="borrower-name"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  Borrower Name / Roll No
                </label>
                <input
                  id="borrower-name"
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma (21CS1001)"
                  value={issueForm.borrower}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, borrower: e.target.value })
                  }
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 text-[#141B24]"
                />
              </div>
              <div>
                <label
                  htmlFor="borrower-due"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1"
                >
                  Due Date
                </label>
                <input
                  id="borrower-due"
                  type="date"
                  value={issueForm.dueDate}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, dueDate: e.target.value })
                  }
                  className="w-full border border-[#D9D4CA] rounded-sm px-3 py-2 text-[#141B24]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#D9D4CA]">
                <button
                  type="button"
                  onClick={() => setIssuingBook(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-[#1B365D] text-white rounded-sm hover:bg-[#142947] cursor-pointer"
                >
                  Confirm Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
