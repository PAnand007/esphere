"use client";

import React, { useState, useEffect, useCallback } from "react";
import { MagnifyingGlassIcon, PlusIcon } from "@/components/Icons";
import { libraryApi, BookLoanRecord } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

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
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load library catalog."
      );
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
      setErrorMsg(
        err instanceof Error ? err.message : "Could not return book copy."
      );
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
      setBanner(
        `Issued "${issuingBook.title}" to ${
          issueForm.borrower.trim() || "Walk-in Member"
        }.`
      );
      setIssuingBook(null);
      setIssueForm({ borrower: "", dueDate: "" });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not issue book copy."
      );
    }
  };

  const handleReturnLoan = async (loanId: number) => {
    setErrorMsg(null);
    try {
      const returned = await libraryApi.returnLoan(loanId);
      await loadLibraryData();
      setBanner(
        returned.fineAmount > 0
          ? `Loan #${loanId} returned with ₹ ${returned.fineAmount} fine.`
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
      setForm({
        isbn: "",
        title: "",
        author: "",
        department: "Computer Science",
        copies: 10,
      });
      setBanner(`Added "${created.title}" to catalog.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not add book.");
    }
  };

  const totalPhysicalCopies = catalog.reduce((s, b) => s + b.totalCopies, 0);
  const availableCopies = catalog.reduce((s, b) => s + b.availableCopies, 0);
  const activeLoanCount = loans.filter((l) => l.status !== "RETURNED").length;
  const overdueCount = loans.filter((l) => l.status === "OVERDUE").length;

  const libraryStats = [
    {
      label: "Catalog Titles",
      val: loaded ? String(catalog.length) : "—",
      sub: "Registered ISBN entries",
      tone: "text-ink",
    },
    {
      label: "Total Copies",
      val: loaded ? totalPhysicalCopies.toLocaleString("en-IN") : "—",
      sub: "All physical copies",
      tone: "text-accent",
    },
    {
      label: "Available Copies",
      val: loaded ? String(availableCopies) : "—",
      sub: "On shelf for issue",
      tone: "text-ok",
    },
    {
      label: "Active Loans",
      val: loaded ? String(activeLoanCount) : "—",
      sub: loaded ? `${overdueCount} overdue` : "Checking register",
      tone: overdueCount > 0 ? "text-err" : "text-ink",
    },
  ];

  const filteredCatalog = catalog.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.isbn.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Library Catalog &amp; Circulation
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Book inventory, issue register, and loan returns
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="erp-btn-primary text-xs font-bold px-3.5 py-2 flex items-center gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          Add Book
        </button>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line rounded-sm bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        {libraryStats.map((st) => (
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
        <div className="p-4 bg-surface-muted border-b border-line flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h2 className="text-sm font-bold text-ink">OPAC Catalog</h2>

          <div className="relative w-full sm:w-72">
            <MagnifyingGlassIcon className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
            <input
              aria-label="Search library catalog"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ISBN, title, author..."
              className="erp-input text-xs pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
              <tr>
                <th className="px-4 py-3">ISBN</th>
                <th className="px-4 py-3">Book Title</th>
                <th className="px-4 py-3">Author(s)</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-center">Available / Total</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filteredCatalog.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No books found in catalog."
                      : "Loading library catalog..."}
                  </td>
                </tr>
              ) : (
                filteredCatalog.map((bk) => (
                  <tr key={bk.isbn} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-ink-muted">
                      {bk.isbn}
                    </td>
                    <td className="px-4 py-3 font-bold text-ink">{bk.title}</td>
                    <td className="px-4 py-3 text-ink-muted">{bk.author}</td>
                    <td className="px-4 py-3 text-ink-muted">
                      {bk.department}
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-ink">
                      {bk.availableCopies} / {bk.totalCopies}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          bk.availableCopies > 0
                            ? "erp-stamp-ok"
                            : "erp-stamp-err"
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
                          className="erp-btn-primary px-2.5 py-1 text-[11px] font-bold disabled:opacity-40"
                        >
                          Issue
                        </button>
                        <button
                          type="button"
                          disabled={bk.availableCopies >= bk.totalCopies}
                          onClick={() => void handleReturnCatalogCopy(bk.isbn)}
                          className="erp-btn-secondary px-2.5 py-1 text-[11px] font-bold disabled:opacity-40"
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

      <div className="erp-ledger">
        <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Loan Register</h2>
          <span className="text-xs font-mono text-ink-muted">
            {activeLoanCount} active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="erp-table-head">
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
            <tbody className="divide-y divide-line-subtle">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-ink-muted">
                    {loaded
                      ? "No book loans recorded."
                      : "Loading loan register..."}
                  </td>
                </tr>
              ) : (
                loans.map((ln) => (
                  <tr key={ln.loanId} className="hover:bg-surface-muted">
                    <td className="px-4 py-3 font-mono font-bold text-accent">
                      #{ln.loanId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{ln.bookTitle}</div>
                      <div className="text-[11px] font-mono text-ink-muted">
                        {ln.isbn}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink">{ln.borrower}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">
                      {ln.issuedAt}
                    </td>
                    <td className="px-4 py-3 font-mono text-ink-muted">
                      {ln.dueDate}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {ln.fineAmount > 0 ? `₹ ${ln.fineAmount}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`erp-stamp ${
                          ln.status === "RETURNED"
                            ? "erp-stamp-ok"
                            : ln.status === "OVERDUE"
                            ? "erp-stamp-err"
                            : "erp-stamp-warn"
                        }`}
                      >
                        {ln.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {ln.status !== "RETURNED" ? (
                        <button
                          type="button"
                          onClick={() => void handleReturnLoan(ln.loanId)}
                          className="text-xs font-bold text-accent underline hover:no-underline cursor-pointer"
                        >
                          Mark Returned
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-ink-muted">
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Book to Catalog"
      >
        <form onSubmit={handleAddBook} className="p-5 space-y-3 text-xs">
          <div>
            <label
              htmlFor="book-isbn"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              ISBN
            </label>
            <input
              id="book-isbn"
              type="text"
              required
              placeholder="978-0132350884"
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              className="erp-input text-xs font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="book-title"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Book Title
            </label>
            <input
              id="book-title"
              type="text"
              required
              placeholder="Clean Code"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="erp-input text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="book-author"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Author
              </label>
              <input
                id="book-author"
                type="text"
                placeholder="Robert C. Martin"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="erp-input text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="book-copies"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Total Copies
              </label>
              <input
                id="book-copies"
                type="number"
                min={1}
                value={form.copies}
                onChange={(e) =>
                  setForm({ ...form, copies: Number(e.target.value) })
                }
                className="erp-input text-xs font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary px-4 py-2 font-bold">
              Add Book
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(issuingBook)}
        onClose={() => setIssuingBook(null)}
        title="Issue Book Copy"
      >
        {issuingBook && (
          <form onSubmit={handleIssueSubmit} className="p-5 space-y-3 text-xs">
            <div className="p-3 erp-panel-muted">
              <div className="font-bold text-ink">{issuingBook.title}</div>
              <div className="font-mono text-[11px] text-ink-muted">
                ISBN {issuingBook.isbn}
              </div>
            </div>
            <div>
              <label
                htmlFor="borrower-name"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Borrower Name / Roll No
              </label>
              <input
                id="borrower-name"
                type="text"
                required
                placeholder="Aarav Sharma (21CS1001)"
                value={issueForm.borrower}
                onChange={(e) =>
                  setIssueForm({ ...issueForm, borrower: e.target.value })
                }
                className="erp-input text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="borrower-due"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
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
                className="erp-input text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setIssuingBook(null)}
                className="erp-btn-secondary px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="erp-btn-primary px-4 py-2 font-bold"
              >
                Confirm Issue
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
