"use client";

import React, { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  CalendarIcon,
  ShieldCheckIcon,
  ArrowDownTrayIcon,
} from "@/components/Icons";
import { facultyApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface FacultyNotice {
  id: number;
  title: string;
  category: "DUTY" | "MEETING" | "EXAM" | "CIRCULAR";
  date: string;
  issuedBy: string;
  summary: string;
  urgent: boolean;
  acknowledged: boolean;
  attachmentName?: string;
}

export default function FacultyNoticesPage() {
  const [notices, setNotices] = useState<FacultyNotice[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewNotice, setPreviewNotice] = useState<FacultyNotice | null>(
    null
  );

  useEffect(() => {
    facultyApi
      .getNotices()
      .then((data) => {
        if (Array.isArray(data)) setNotices(data);
      })
      .catch((err: unknown) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load faculty notices."
        );
      })
      .finally(() => setLoaded(true));
  }, []);

  const handleAcknowledge = async (id: number) => {
    setErrorMsg(null);
    try {
      const updated = await facultyApi.acknowledgeNotice(id);
      setNotices((prev) => prev.map((n) => (n.id === id ? updated : n)));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not acknowledge circular."
      );
    }
  };

  const filteredNotices = notices.filter((n) => {
    const matchesCategory =
      filterCategory === "ALL" || n.category === filterCategory;
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.issuedBy.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getBadgeStyle = (category: FacultyNotice["category"]) => {
    switch (category) {
      case "DUTY":
        return "erp-stamp-err";
      case "EXAM":
        return "erp-stamp-warn";
      default:
        return "erp-stamp-accent";
    }
  };

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Department Notices
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Official circulars, duty assignments, and meeting schedules
          </p>
        </div>
        <div className="text-xs font-mono font-semibold text-ink-muted">
          {notices.filter((n) => !n.acknowledged).length} unacknowledged
        </div>
      </div>

      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div className="erp-panel p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div
          className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0"
          role="group"
          aria-label="Filter notices by category"
        >
          {["ALL", "DUTY", "MEETING", "EXAM", "CIRCULAR"].map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={filterCategory === cat}
              onClick={() => setFilterCategory(cat)}
              className={`text-xs font-bold px-3 py-1.5 rounded-sm border cursor-pointer ${
                filterCategory === cat
                  ? "bg-accent text-white border-accent"
                  : "bg-surface text-ink-muted border-line hover:bg-surface-muted hover:text-ink"
              }`}
            >
              {cat === "ALL" ? "All" : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlassIcon className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
          <input
            aria-label="Search circulars or duties"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search circulars or duties..."
            className="erp-input text-xs pl-9"
          />
        </div>
      </div>

      <div className="erp-ledger divide-y divide-line-subtle">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className={`p-5 ${notice.urgent ? "border-l-4 border-l-err" : ""}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`erp-stamp ${getBadgeStyle(notice.category)}`}>
                  {notice.category}
                </span>

                {notice.urgent && (
                  <span className="erp-stamp erp-stamp-err">Urgent</span>
                )}

                <span className="text-xs text-ink-muted flex items-center gap-1 font-mono">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {notice.date}
                </span>
              </div>

              <span className="text-xs text-ink-muted">
                Issued by:{" "}
                <strong className="text-ink">{notice.issuedBy}</strong>
              </span>
            </div>

            <h2 className="text-base font-bold text-ink mt-2">
              {notice.title}
            </h2>

            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
              {notice.summary}
            </p>

            <div className="mt-4 pt-3 border-t border-line-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {notice.attachmentName ? (
                <button
                  type="button"
                  onClick={() => setPreviewNotice(notice)}
                  className="flex items-center gap-1.5 text-xs text-accent underline hover:no-underline font-medium cursor-pointer"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>{notice.attachmentName}</span>
                </button>
              ) : (
                <span className="text-xs text-ink-muted">No attachments</span>
              )}

              <div>
                {notice.acknowledged ? (
                  <span className="erp-stamp erp-stamp-ok inline-flex items-center gap-1">
                    <ShieldCheckIcon className="w-3.5 h-3.5" />
                    Acknowledged
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleAcknowledge(notice.id)}
                    className="erp-btn-primary text-xs font-bold px-3 py-1.5"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="p-8 text-center text-ink-muted text-xs">
            {loaded
              ? "No notices match your current filters."
              : "Loading faculty notices..."}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(previewNotice)}
        onClose={() => setPreviewNotice(null)}
        title={previewNotice?.attachmentName || "Circular Attachment"}
      >
        {previewNotice && (
          <div className="p-5 space-y-3 text-xs">
            <div className="font-bold text-ink">{previewNotice.title}</div>
            <div className="text-ink-muted">
              Issued by {previewNotice.issuedBy} &bull; {previewNotice.date}
            </div>
            <p className="text-ink leading-relaxed erp-panel-muted p-3">
              {previewNotice.summary}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPreviewNotice(null)}
                className="erp-btn-secondary px-4 py-2 font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="erp-btn-primary px-4 py-2 font-bold"
              >
                Print Circular
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
