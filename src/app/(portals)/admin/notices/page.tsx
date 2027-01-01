"use client";

import React, { useState, useEffect } from "react";
import { BellIcon, PlusIcon, TrashIcon, CalendarIcon } from "@/components/Icons";
import { adminApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { StatusBanner } from "@/components/ui/StatusBanner";

interface AdminNoticeItem {
  id: number;
  title: string;
  description: string;
  targetRole: "ALL" | "STUDENT" | "FACULTY";
  createdBy: string;
  createdAt: string;
  urgent: boolean;
}

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<AdminNoticeItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetRole: "ALL" as AdminNoticeItem["targetRole"],
    urgent: false,
  });

  useEffect(() => {
    async function loadNotices() {
      try {
        const data = await adminApi.getNotices();
        if (Array.isArray(data)) {
          setNotices(
            data.map((n: any) => ({
              id: n.noticeId,
              title: n.title,
              description: n.description || "",
              targetRole: n.targetRole || "ALL",
              createdBy: n.createdBy || "Central Admin",
              createdAt: n.createdAt
                ? new Date(n.createdAt).toLocaleDateString()
                : "Today",
              urgent: Boolean(n.urgent),
            }))
          );
        }
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load notices."
        );
      } finally {
        setLoaded(true);
      }
    }
    void loadNotices();
  }, []);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) return;
    setErrorMsg(null);
    setBanner(null);

    try {
      const createdNotice = await adminApi.createNotice({
        title: formData.title,
        description: formData.description,
        targetRole: formData.targetRole,
        urgent: formData.urgent,
      });
      const newNotice: AdminNoticeItem = {
        id: createdNotice.noticeId,
        title: createdNotice.title,
        description: createdNotice.description || formData.description,
        targetRole: createdNotice.targetRole || formData.targetRole,
        createdBy: createdNotice.createdBy || "Central Administration",
        createdAt: "Today",
        urgent: Boolean(createdNotice.urgent ?? formData.urgent),
      };
      setNotices((prev) => [newNotice, ...prev]);
      setIsModalOpen(false);
      setBanner(
        `Published notice to ${
          formData.targetRole === "ALL"
            ? "All Users"
            : `${formData.targetRole}S`
        }.`
      );
      setFormData({
        title: "",
        description: "",
        targetRole: "ALL",
        urgent: false,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not publish notice."
      );
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete circular "${title}"?`)) return;
    setErrorMsg(null);
    setBanner(null);

    try {
      await adminApi.deleteNotice(id);
      setNotices((prev) => prev.filter((n) => n.id !== id));
      setBanner("Removed notice.");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not delete notice."
      );
    }
  };

  const filteredNotices = notices.filter((n) => {
    if (filterRole === "ALL") return true;
    return n.targetRole === filterRole;
  });

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Campus Notices
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Publish official notices to student and faculty portals
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="erp-btn-primary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          Publish Notice
        </button>
      </div>

      {banner && <StatusBanner tone="ok">{banner}</StatusBanner>}
      {errorMsg && <StatusBanner tone="err">{errorMsg}</StatusBanner>}

      <div
        className="flex items-center gap-2 border-b border-line pb-2"
        role="group"
        aria-label="Filter notices by audience"
      >
        {[
          { label: "All", val: "ALL" },
          { label: "Students", val: "STUDENT" },
          { label: "Faculty", val: "FACULTY" },
        ].map((tab) => (
          <button
            key={tab.val}
            type="button"
            aria-pressed={filterRole === tab.val}
            onClick={() => setFilterRole(tab.val)}
            className={`text-xs font-bold px-3 py-1.5 rounded-sm border cursor-pointer ${
              filterRole === tab.val
                ? "bg-accent text-white border-accent"
                : "bg-surface text-ink-muted border-line hover:bg-surface-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="erp-ledger divide-y divide-line-subtle">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className={`p-5 ${notice.urgent ? "border-l-4 border-l-err" : ""}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="erp-stamp erp-stamp-accent">
                  Audience: {notice.targetRole}
                </span>

                {notice.urgent && (
                  <span className="erp-stamp erp-stamp-err">Urgent</span>
                )}

                <span className="text-xs text-ink-muted flex items-center gap-1 font-mono">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {notice.createdAt}
                </span>
              </div>

              <span className="text-xs text-ink-muted">
                Issued by:{" "}
                <strong className="text-ink">{notice.createdBy}</strong>
              </span>
            </div>

            <h2 className="text-base font-bold text-ink mt-2">
              {notice.title}
            </h2>

            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
              {notice.description}
            </p>

            <div className="mt-4 pt-3 border-t border-line-subtle flex items-center justify-between">
              <span className="text-xs font-mono text-ink-muted">
                Notice #{notice.id}
              </span>

              <button
                type="button"
                onClick={() => void handleDelete(notice.id, notice.title)}
                className="text-xs text-err hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <TrashIcon className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="p-8 text-center text-ink-muted text-xs">
            {loaded
              ? "No notices match this filter."
              : "Loading campus notices..."}
          </div>
        )}
      </div>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Publish Campus Notice"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleBroadcast} className="p-5 space-y-4 text-xs">
          <div>
            <label
              htmlFor="adm-notice-title"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Title
            </label>
            <input
              id="adm-notice-title"
              type="text"
              required
              placeholder="Schedule for Mid-Term Examination 2026"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="erp-input text-xs font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="adm-notice-aud"
                className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
              >
                Audience
              </label>
              <select
                id="adm-notice-aud"
                value={formData.targetRole}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    targetRole: e.target.value as AdminNoticeItem["targetRole"],
                  })
                }
                className="erp-input text-xs"
              >
                <option value="ALL">All Campus Users</option>
                <option value="STUDENT">Students</option>
                <option value="FACULTY">Faculty &amp; Staff</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={formData.urgent}
                  onChange={(e) =>
                    setFormData({ ...formData, urgent: e.target.checked })
                  }
                  className="w-4 h-4 accent-accent"
                />
                Mark as Urgent
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="adm-notice-body"
              className="block text-[11px] font-bold text-ink-muted uppercase mb-1"
            >
              Message
            </label>
            <textarea
              id="adm-notice-body"
              required
              rows={4}
              placeholder="Enter notice text..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="erp-input text-xs leading-relaxed"
            />
          </div>

          <div className="pt-3 border-t border-line flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="erp-btn-secondary px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="erp-btn-primary px-4 py-2 font-bold flex items-center gap-1.5"
            >
              <BellIcon className="w-4 h-4" />
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
